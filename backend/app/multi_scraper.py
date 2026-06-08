"""
Multi-Site Rental Property Scraper
Unified scraping from MagicBricks, 99acres, Housing.com, NoBroker, CommonFloor
"""

import time
import re
import random
import logging
from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
from dataclasses import dataclass, field
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime

import httpx
from bs4 import BeautifulSoup
from bs4 import BeautifulSoup

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# User agents pool for rotation
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Safari/605.1.15",
]


@dataclass
class ScrapedProperty:
    """Unified property data structure across all sources"""
    title: str
    rent: float
    deposit: float
    bhk: str
    area: str
    locality: str
    furnishing: str
    contact_type: str
    source: str  # magicbricks, 99acres, housing, nobroker, commonfloor
    source_url: str = ""
    scraped_at: str = field(default_factory=lambda: datetime.now().isoformat())
    
    # Optional enhanced fields
    bathrooms: Optional[int] = None
    floor: Optional[str] = None
    parking: Optional[int] = None
    amenities: List[str] = field(default_factory=list)
    description: str = ""
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "title": self.title,
            "rent": self.rent,
            "deposit": self.deposit,
            "bhk": self.bhk,
            "area": self.area,
            "locality": self.locality,
            "furnishing": self.furnishing,
            "contact_type": self.contact_type,
            "source": self.source,
            "source_url": self.source_url,
            "scraped_at": self.scraped_at,
            "bathrooms": self.bathrooms,
            "floor": self.floor,
            "parking": self.parking,
            "amenities": self.amenities,
            "description": self.description,
        }


class BaseScraper(ABC):
    """Abstract base class for all site scrapers"""
    
    SITE_NAME: str = "base"
    BASE_URL: str = ""
    
    def __init__(self, city: str = "pune", max_pages: int = 3):
        self.city = city.lower()
        self.max_pages = max_pages
        self.client = None
        self.properties: List[ScrapedProperty] = []
        self.min_delay = 2.0
        self.max_delay = 5.0
        
    def _get_random_user_agent(self) -> str:
        return random.choice(USER_AGENTS)
    
    def _random_delay(self, min_sec: float = None, max_sec: float = None):
        """Add random delay to mimic human behavior"""
        min_sec = min_sec or self.min_delay
        max_sec = max_sec or self.max_delay
        delay = random.uniform(min_sec, max_sec)
        logger.debug(f"Sleeping for {delay:.2f} seconds...")
        time.sleep(delay)
    
    def get_html(self, url: str) -> str:
        """Fetch HTML content using httpx to replace Selenium"""
        logger.info(f"[{self.SITE_NAME}] Fetching {url} via httpx...")
        headers = {
            'User-Agent': self._get_random_user_agent(),
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
        }
        with httpx.Client(headers=headers, timeout=15.0, follow_redirects=True) as client:
            resp = client.get(url)
            resp.raise_for_status()
            return resp.text
    
    def extract_number(self, text: str, default: float = 0) -> float:
        """Extract numeric value from text with Indian number system support"""
        if not text:
            return default
        
        text = str(text).lower().replace(',', '').replace('₹', '').strip()
        numbers = re.findall(r'[\d.]+', text)
        
        if not numbers:
            return default
        
        value = float(numbers[0])
        
        multipliers = {
            'lakh': 100000, 'lac': 100000, 'l': 100000,
            'cr': 10000000, 'crore': 10000000,
            'k': 1000, 'thousand': 1000
        }
        
        for key, mult in multipliers.items():
            if key in text:
                return value * mult
        
        # If small number, likely in thousands
        return value if value > 1000 else value * 1000
    
    def extract_bhk(self, text: str) -> str:
        """Extract BHK configuration from text"""
        if not text:
            return "Not Specified"
        
        text = str(text).upper()
        match = re.search(r'(\d+)\s*BHK', text)
        if match:
            return f"{match.group(1)} BHK"
        
        # Try RK
        if 'RK' in text or '1RK' in text:
            return "1 RK"
        
        return "Not Specified"
    
    def extract_area(self, text: str) -> str:
        """Extract area from text"""
        if not text:
            return "Not Specified"
        
        text = str(text).lower()
        match = re.search(r'(\d+)\s*(sq\.?\s*ft|sqft|sft|sq)', text, re.I)
        if match:
            return f"{match.group(1)} sqft"
        
        return "Not Specified"
    
    def clean_locality(self, text: str) -> str:
        """Clean and normalize locality name"""
        if not text:
            return ""
        
        text = str(text).strip()
        # Remove common prefixes/suffixes
        text = re.sub(r'^(sector|block|phase)\s*', '', text, flags=re.I)
        text = re.sub(r'\s+(pune|maharashtra|india)$', '', text, flags=re.I)
        return text.title()
    
    @abstractmethod
    def build_url(self, page: int = 1) -> str:
        """Build the search URL for a specific page"""
        pass
    
    @abstractmethod
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        """Parse property listings from the page"""
        pass
    
    def scrape(self) -> List[ScrapedProperty]:
        """Main scraping method without selenium"""
        logger.info(f"\n{'='*60}")
        logger.info(f"🔍 Starting {self.SITE_NAME} scraper for {self.city}")
        logger.info(f"{'='*60}")
        
        try:
            for page in range(1, self.max_pages + 1):
                url = self.build_url(page)
                logger.info(f"[{self.SITE_NAME}] Scraping page {page}: {url}")
                
                try:
                    html = self.get_html(url)
                    self._random_delay(1.0, 3.0)
                    
                    soup = BeautifulSoup(html, 'html.parser')
                    page_properties = self.parse_listings(soup)
                    
                    logger.info(f"[{self.SITE_NAME}] Found {len(page_properties)} properties on page {page}")
                    self.properties.extend(page_properties)
                    
                    if len(page_properties) == 0:
                        logger.warning(f"[{self.SITE_NAME}] No functional DOM layout on page {page}, stopping")
                        break
                        
                except Exception as e:
                    logger.error(f"[{self.SITE_NAME}] Error on page {page}: {e}")
                    continue
                    
        finally:
            pass
        
        logger.info(f"[{self.SITE_NAME}] ✅ Total scraped: {len(self.properties)} properties")
        return self.properties


class MagicBricksScraper(BaseScraper):
    """Scraper for magicbricks.com"""
    
    SITE_NAME = "MagicBricks"
    BASE_URL = "https://www.magicbricks.com"
    
    def build_url(self, page: int = 1) -> str:
        base = f"{self.BASE_URL}/property-for-rent/residential-real-estate?cityName={self.city}"
        return f"{base}&page={page}" if page > 1 else base
    
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        properties = []
        
        # Find property cards
        cards = soup.find_all('div', class_=re.compile('mb-srp__card'))
        
        for card in cards:
            try:
                # Title
                title_elem = card.find(['h2', 'a'], class_=re.compile('mb-srp__card--title'))
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Rent
                rent_elem = card.find('div', class_=re.compile('mb-srp__card__price--amount'))
                rent = self.extract_number(rent_elem.get_text(strip=True)) if rent_elem else 0
                
                # Deposit
                deposit_elem = card.find('div', class_=re.compile('deposit'))
                deposit = self.extract_number(deposit_elem.get_text(strip=True)) if deposit_elem else rent * 2
                
                # BHK
                config_elem = card.find('div', class_=re.compile('mb-srp__card__summary--value'))
                bhk = self.extract_bhk(config_elem.get_text(strip=True)) if config_elem else "Not Specified"
                
                # Area
                area_elem = card.find('div', class_=re.compile('carpet'))
                area = self.extract_area(area_elem.get_text(strip=True)) if area_elem else "Not Specified"
                
                # Locality
                locality = ""
                if 'in ' in title:
                    locality = title.split(' in ')[-1].split(',')[0].strip()
                locality = self.clean_locality(locality)
                
                # Furnishing
                furnish_elem = card.find('div', string=re.compile('furnished|unfurnished', re.I))
                furnishing = "Not Specified"
                if furnish_elem:
                    text = furnish_elem.get_text(strip=True).lower()
                    if 'unfurnished' in text:
                        furnishing = 'Unfurnished'
                    elif 'semi' in text:
                        furnishing = 'Semi-Furnished'
                    elif 'furnished' in text:
                        furnishing = 'Fully-Furnished'
                
                # Contact type
                contact_elem = card.find('div', class_=re.compile('mb-srp__card__ads'))
                contact_type = 'Broker' if contact_elem and 'broker' in contact_elem.get_text(strip=True).lower() else 'Owner'
                
                # URL
                link_elem = card.find('a', href=True)
                source_url = f"{self.BASE_URL}{link_elem['href']}" if link_elem else ""
                
                if rent > 0 and locality:
                    properties.append(ScrapedProperty(
                        title=title,
                        rent=rent,
                        deposit=deposit,
                        bhk=bhk,
                        area=area,
                        locality=locality,
                        furnishing=furnishing,
                        contact_type=contact_type,
                        source="magicbricks",
                        source_url=source_url
                    ))
                    
            except Exception as e:
                logger.debug(f"[MagicBricks] Error parsing card: {e}")
                continue
        
        return properties


class NinetyNineAcresScraper(BaseScraper):
    """Scraper for 99acres.com"""
    
    SITE_NAME = "99acres"
    BASE_URL = "https://www.99acres.com"
    
    def build_url(self, page: int = 1) -> str:
        # 99acres URL structure
        return f"{self.BASE_URL}/rent/flats-in-{self.city}-ffid-page-{page}"
    
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        properties = []
        
        # 99acres uses different card structures
        cards = soup.find_all('div', class_=re.compile('srpTuple|projectTuple|tupleNew'))
        
        if not cards:
            cards = soup.find_all('section', class_=re.compile('srpTuple'))
        
        for card in cards:
            try:
                # Title and BHK
                title_elem = card.find(['h2', 'a'], class_=re.compile('srpTuple__propertyAddress|tupleNew__propType'))
                if not title_elem:
                    title_elem = card.find('td', class_=re.compile('srpTuple'))
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Rent - look for price element
                rent_elem = card.find('span', class_=re.compile('srpTuple__price|list_property_price'))
                if not rent_elem:
                    rent_elem = card.find('td', class_=re.compile('price'))
                rent = self.extract_number(rent_elem.get_text(strip=True)) if rent_elem else 0
                
                # BHK
                bhk_elem = card.find('td', class_=re.compile('srpTuple__icon--type'))
                bhk = self.extract_bhk(bhk_elem.get_text(strip=True) if bhk_elem else title)
                
                # Area
                area_elem = card.find('td', class_=re.compile('srpTuple__areaValue'))
                area = self.extract_area(area_elem.get_text(strip=True)) if area_elem else "Not Specified"
                
                # Locality
                locality_elem = card.find('a', class_=re.compile('srpTuple__locName|body_med'))
                locality = self.clean_locality(locality_elem.get_text(strip=True)) if locality_elem else ""
                
                # Furnishing
                furnish_elem = card.find(string=re.compile('furnished', re.I))
                furnishing = "Not Specified"
                if furnish_elem:
                    text = str(furnish_elem).lower()
                    if 'unfurnished' in text:
                        furnishing = 'Unfurnished'
                    elif 'semi' in text:
                        furnishing = 'Semi-Furnished'
                    elif 'furnished' in text:
                        furnishing = 'Fully-Furnished'
                
                # URL
                link_elem = card.find('a', href=True)
                source_url = link_elem['href'] if link_elem else ""
                if source_url and not source_url.startswith('http'):
                    source_url = f"{self.BASE_URL}{source_url}"
                
                # Default deposit
                deposit = rent * 2
                
                if rent > 0:
                    properties.append(ScrapedProperty(
                        title=title or f"{bhk} in {locality}",
                        rent=rent,
                        deposit=deposit,
                        bhk=bhk,
                        area=area,
                        locality=locality or self.city.title(),
                        furnishing=furnishing,
                        contact_type="Owner",  # 99acres doesn't always specify
                        source="99acres",
                        source_url=source_url
                    ))
                    
            except Exception as e:
                logger.debug(f"[99acres] Error parsing card: {e}")
                continue
        
        return properties


class HousingComScraper(BaseScraper):
    """Scraper for housing.com"""
    
    SITE_NAME = "Housing.com"
    BASE_URL = "https://housing.com"
    
    def build_url(self, page: int = 1) -> str:
        return f"{self.BASE_URL}/in/{self.city}/{self.city}-real-estate-pg-{page}"
    
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        properties = []
        
        # Housing.com card selectors
        cards = soup.find_all('div', class_=re.compile('css-.*listing|property-card'))
        
        if not cards:
            # Try alternative selector
            cards = soup.find_all('article')
        
        for card in cards:
            try:
                # Title
                title_elem = card.find(['h2', 'h3', 'a'], class_=re.compile('css-.*title'))
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Price/Rent
                price_elem = card.find('span', class_=re.compile('css-.*price'))
                rent = self.extract_number(price_elem.get_text(strip=True)) if price_elem else 0
                
                # BHK
                bhk = self.extract_bhk(title)
                
                # Area
                area_elem = card.find('span', string=re.compile(r'\d+\s*sq', re.I))
                area = self.extract_area(area_elem.get_text(strip=True) if area_elem else "")
                
                # Locality
                locality_elem = card.find('span', class_=re.compile('css-.*locality'))
                locality = self.clean_locality(locality_elem.get_text(strip=True)) if locality_elem else ""
                
                # URL
                link_elem = card.find('a', href=True)
                source_url = link_elem['href'] if link_elem else ""
                if source_url and not source_url.startswith('http'):
                    source_url = f"{self.BASE_URL}{source_url}"
                
                if rent > 0:
                    properties.append(ScrapedProperty(
                        title=title or f"{bhk} in {locality}",
                        rent=rent,
                        deposit=rent * 2,
                        bhk=bhk,
                        area=area,
                        locality=locality or self.city.title(),
                        furnishing="Not Specified",
                        contact_type="Owner",
                        source="housing",
                        source_url=source_url
                    ))
                    
            except Exception as e:
                logger.debug(f"[Housing.com] Error parsing card: {e}")
                continue
        
        return properties


class NoBrokerScraper(BaseScraper):
    """Scraper for nobroker.in"""
    
    SITE_NAME = "NoBroker"
    BASE_URL = "https://www.nobroker.in"
    
    def build_url(self, page: int = 1) -> str:
        return f"{self.BASE_URL}/property/rent/{self.city}?searchParam=W3sibGF0IjoxOC41MjA0MzAzLCJsb24iOjczLjg1Njc0Mzc5OTk5OTk5LCJwbGFjZUlkIjoiQ2hJSmZmY0NyaFBBd2pzUnRlT29tNW1YV0I4IiwicGxhY2VOYW1lIjoiUHVuZSJ9XQ==&orderBy=&orderByField=&pageNo={page}"
    
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        properties = []
        
        # NoBroker card selectors
        cards = soup.find_all('article', class_=re.compile('card'))
        
        if not cards:
            cards = soup.find_all('div', class_=re.compile('nb__.*card'))
        
        for card in cards:
            try:
                # Title
                title_elem = card.find(['h2', 'h3'], class_=re.compile('heading'))
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Rent
                rent_elem = card.find('span', class_=re.compile('rent'))
                rent = self.extract_number(rent_elem.get_text(strip=True)) if rent_elem else 0
                
                # Deposit
                deposit_elem = card.find('span', string=re.compile('deposit', re.I))
                deposit = self.extract_number(deposit_elem.find_next('span').get_text(strip=True)) if deposit_elem else rent * 2
                
                # BHK
                bhk = self.extract_bhk(title)
                
                # Area
                area_elem = card.find('span', string=re.compile(r'\d+\s*sq', re.I))
                area = self.extract_area(area_elem.get_text(strip=True) if area_elem else "")
                
                # Locality
                locality_elem = card.find('span', class_=re.compile('sublocality|locality'))
                locality = self.clean_locality(locality_elem.get_text(strip=True)) if locality_elem else ""
                
                # Furnishing
                furnish_elem = card.find(string=re.compile('furnished', re.I))
                furnishing = "Not Specified"
                if furnish_elem:
                    text = str(furnish_elem).lower()
                    if 'unfurnished' in text:
                        furnishing = 'Unfurnished'
                    elif 'semi' in text:
                        furnishing = 'Semi-Furnished'
                    elif 'furnished' in text:
                        furnishing = 'Fully-Furnished'
                
                # URL
                link_elem = card.find('a', href=True)
                source_url = link_elem['href'] if link_elem else ""
                if source_url and not source_url.startswith('http'):
                    source_url = f"{self.BASE_URL}{source_url}"
                
                if rent > 0:
                    properties.append(ScrapedProperty(
                        title=title or f"{bhk} in {locality}",
                        rent=rent,
                        deposit=deposit,
                        bhk=bhk,
                        area=area,
                        locality=locality or self.city.title(),
                        furnishing=furnishing,
                        contact_type="Owner",  # NoBroker is owner-only
                        source="nobroker",
                        source_url=source_url
                    ))
                    
            except Exception as e:
                logger.debug(f"[NoBroker] Error parsing card: {e}")
                continue
        
        return properties


class CommonFloorScraper(BaseScraper):
    """Scraper for commonfloor.com"""
    
    SITE_NAME = "CommonFloor"
    BASE_URL = "https://www.commonfloor.com"
    
    def build_url(self, page: int = 1) -> str:
        return f"{self.BASE_URL}/listing-search?city={self.city}&property_type=apartment&transaction=rent&page={page}"
    
    def parse_listings(self, soup: BeautifulSoup) -> List[ScrapedProperty]:
        properties = []
        
        # CommonFloor card selectors
        cards = soup.find_all('div', class_=re.compile('property-card|listing-card'))
        
        for card in cards:
            try:
                # Title
                title_elem = card.find(['h2', 'h3', 'a'], class_=re.compile('title'))
                title = title_elem.get_text(strip=True) if title_elem else ""
                
                # Rent
                rent_elem = card.find('span', class_=re.compile('price|rent'))
                rent = self.extract_number(rent_elem.get_text(strip=True)) if rent_elem else 0
                
                # BHK
                bhk = self.extract_bhk(title)
                
                # Area
                area_elem = card.find('span', string=re.compile(r'\d+\s*sq', re.I))
                area = self.extract_area(area_elem.get_text(strip=True) if area_elem else "")
                
                # Locality
                locality_elem = card.find('span', class_=re.compile('locality|location'))
                locality = self.clean_locality(locality_elem.get_text(strip=True)) if locality_elem else ""
                
                # URL
                link_elem = card.find('a', href=True)
                source_url = link_elem['href'] if link_elem else ""
                if source_url and not source_url.startswith('http'):
                    source_url = f"{self.BASE_URL}{source_url}"
                
                if rent > 0:
                    properties.append(ScrapedProperty(
                        title=title or f"{bhk} in {locality}",
                        rent=rent,
                        deposit=rent * 2,
                        bhk=bhk,
                        area=area,
                        locality=locality or self.city.title(),
                        furnishing="Not Specified",
                        contact_type="Owner",
                        source="commonfloor",
                        source_url=source_url
                    ))
                    
            except Exception as e:
                logger.debug(f"[CommonFloor] Error parsing card: {e}")
                continue
        
        return properties


class MultiSiteScraper:
    """Orchestrator for multi-site scraping"""
    
    AVAILABLE_SCRAPERS = {
        "magicbricks": MagicBricksScraper,
        "99acres": NinetyNineAcresScraper,
        "housing": HousingComScraper,
        "nobroker": NoBrokerScraper,
        "commonfloor": CommonFloorScraper,
    }
    
    def __init__(self, city: str = "pune", max_pages: int = 3, sites: List[str] = None):
        self.city = city
        self.max_pages = max_pages
        self.sites = sites or list(self.AVAILABLE_SCRAPERS.keys())
        self.all_properties: List[ScrapedProperty] = []
        self.stats = {}
    
    def scrape_all(self, parallel: bool = False) -> List[ScrapedProperty]:
        """Scrape all specified sites"""
        logger.info(f"\n{'='*60}")
        logger.info(f"🚀 MULTI-SITE SCRAPING: {', '.join(self.sites)}")
        logger.info(f"   City: {self.city}, Max pages per site: {self.max_pages}")
        logger.info(f"{'='*60}\n")
        
        if parallel:
            self._scrape_parallel()
        else:
            self._scrape_sequential()
        
        # Deduplicate
        self._deduplicate()
        
        # Log summary
        self._log_summary()
        
        return self.all_properties
    
    def _scrape_sequential(self):
        """Scrape sites one by one"""
        for site_name in self.sites:
            if site_name not in self.AVAILABLE_SCRAPERS:
                logger.warning(f"Unknown site: {site_name}, skipping")
                continue
            
            try:
                scraper_class = self.AVAILABLE_SCRAPERS[site_name]
                scraper = scraper_class(city=self.city, max_pages=self.max_pages)
                properties = scraper.scrape()
                
                self.stats[site_name] = len(properties)
                self.all_properties.extend(properties)
                
            except Exception as e:
                logger.error(f"Error scraping {site_name}: {e}")
                self.stats[site_name] = 0
    
    def _scrape_parallel(self):
        """Scrape sites in parallel"""
        with ThreadPoolExecutor(max_workers=3) as executor:
            futures = {}
            
            for site_name in self.sites:
                if site_name not in self.AVAILABLE_SCRAPERS:
                    continue
                    
                scraper_class = self.AVAILABLE_SCRAPERS[site_name]
                scraper = scraper_class(city=self.city, max_pages=self.max_pages)
                futures[executor.submit(scraper.scrape)] = site_name
            
            for future in as_completed(futures):
                site_name = futures[future]
                try:
                    properties = future.result()
                    self.stats[site_name] = len(properties)
                    self.all_properties.extend(properties)
                except Exception as e:
                    logger.error(f"Error scraping {site_name}: {e}")
                    self.stats[site_name] = 0
    
    def _deduplicate(self):
        """Remove duplicate listings based on title, locality, and rent"""
        seen = set()
        unique_properties = []
        
        for prop in self.all_properties:
            # Create a key for deduplication
            key = (
                prop.title.lower()[:50],  # First 50 chars of title
                prop.locality.lower(),
                int(prop.rent / 1000) * 1000  # Round rent to nearest 1000
            )
            
            if key not in seen:
                seen.add(key)
                unique_properties.append(prop)
        
        removed = len(self.all_properties) - len(unique_properties)
        if removed > 0:
            logger.info(f"🔄 Removed {removed} duplicate listings")
        
        self.all_properties = unique_properties
    
    def _log_summary(self):
        """Log scraping summary"""
        logger.info(f"\n{'='*60}")
        logger.info("📊 SCRAPING SUMMARY")
        logger.info(f"{'='*60}")
        
        for site, count in self.stats.items():
            emoji = "✅" if count > 0 else "❌"
            logger.info(f"   {emoji} {site}: {count} properties")
        
        logger.info(f"\n   🎯 TOTAL (after deduplication): {len(self.all_properties)} properties")
        logger.info(f"{'='*60}\n")
    
    def to_dataframe(self):
        """Convert properties to pandas DataFrame"""
        import pandas as pd
        return pd.DataFrame([p.to_dict() for p in self.all_properties])


def scrape_multiple_sites(
    city: str = "pune",
    max_pages: int = 3,
    sites: List[str] = None,
    parallel: bool = False
) -> List[Dict[str, Any]]:
    """
    Main function to scrape multiple rental sites
    
    Args:
        city: City name (default: pune)
        max_pages: Max pages to scrape per site
        sites: List of sites to scrape (default: all)
        parallel: Whether to scrape in parallel
    
    Returns:
        List of property dictionaries
    """
    scraper = MultiSiteScraper(city=city, max_pages=max_pages, sites=sites)
    properties = scraper.scrape_all(parallel=parallel)
    return [p.to_dict() for p in properties]
