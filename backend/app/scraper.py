import time
import re
import pandas as pd
import httpx
from bs4 import BeautifulSoup
import warnings
warnings.filterwarnings('ignore')

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
]


def extract_number(text, multipliers={'lakh': 100000, 'lac': 100000, 'l': 100000, 'cr': 10000000, 'crore': 10000000, 'k': 1000}):
    """Extract numeric value from text with Indian number system"""
    if not text:
        return None
    
    # Strip symbols but preserve words
    text = str(text).lower().replace(',', '').replace('₹', '').strip()
    
    # Find the actual number part
    numbers = re.findall(r'[\d.]+', text)
    if not numbers:
        return None
    
    value = float(numbers[0])
    
    # Check words cleanly by splitting rather than 'in text' which catches random substrings
    words = text.split()
    for key, mult in multipliers.items():
        if any(w == key or w.endswith(key) for w in words):
            return value * mult
            
    # Default safeguard if no multiplier word found but value is small: 
    # Do NOT multiply blindly by 1000 because people put fake values like '1'.
    if value < 100:
        return value * 1000  # Maintain the fallback for short notations like 15 for 15k, but Pydantic will catch values < 2000
        
    return value


def scrape_magicbricks(city="pune", max_pages=3):
    """
    Scrape MagicBricks for rental properties using httpx
    """
    print("\n" + "="*60)
    print(f"STARTING HTTPX WEB SCRAPING FROM MAGICBRICKS")
    print("="*60)
    
    properties = []
    bhk_configs = [
        ('1', '1 BHK'),
        ('2', '2 BHK'),
        ('3', '3 BHK'),
        ('4,5', '4+ BHK')
    ]
    
    try:
        with httpx.Client(headers=get_random_headers(), timeout=15.0, follow_redirects=True) as client:
            for bhk_param, bhk_label in bhk_configs:
                print(f"\n📍 Scraping {bhk_label} properties...")
                url = f"https://www.magicbricks.com/property-for-rent/residential-real-estate?bedroom={bhk_param}&cityName={city}"
                
                for page in range(1, max_pages + 1):
                    page_url = f"{url}&page={page}" if page > 1 else url
                    try:
                        print(f"  Accessing page {page}: {page_url}")
                        resp = client.get(page_url)
                        resp.raise_for_status()
                        page_source = resp.text
                        time.sleep(1)
                    except Exception as e:
                        print(f"  Error loading page {page}: {e}")
                        continue
                    
                    soup = BeautifulSoup(page_source, 'html.parser')
                    cards = soup.find_all('div', class_=re.compile('mb-srp__card|card', re.I))
                    
                    if not cards:
                        print(f"  ⚠️ Warning: No property cards found on page {page}.")
                        continue
                    
                    print(f"  Found {len(cards)} property cards on page {page}")
                    page_properties = 0
                    
                    for card in cards:
                        try:
                            prop = {}
                            
                            title_elem = card.find(['h2', 'a'], class_=re.compile('mb-srp__card--title|title'))
                            prop['title'] = title_elem.get_text(strip=True) if title_elem else ''
                            
                            rent_elem = card.find('div', class_=re.compile('mb-srp__card__price--amount|price'))
                            prop['rent'] = extract_number(rent_elem.get_text(strip=True)) if rent_elem else None
                            
                            deposit_elem = card.find('div', class_=re.compile('deposit'))
                            prop['deposit'] = extract_number(deposit_elem.get_text(strip=True)) if deposit_elem else None
                            
                            prop['bhk'] = bhk_label
                            
                            area_elem = card.find('div', class_=re.compile('carpet|area'))
                            if area_elem:
                                area_text = area_elem.get_text(strip=True)
                                area_match = re.search(r'(\d+)\s*sq', area_text, re.I)
                                prop['area'] = f"{area_match.group(1)} sqft" if area_match else area_text
                            else:
                                prop['area'] = 'Not Specified'
                            
                            if 'in ' in prop['title']:
                                prop['locality'] = prop['title'].split(' in ')[-1].split(',')[0].strip()
                            else:
                                prop['locality'] = prop['title'].split(',')[0].strip() if ',' in prop['title'] else ''
                            
                            prop['furnishing'] = 'Not Specified'
                            prop['contact_type'] = 'Owner' if 'owner' in prop['title'].lower() else 'Broker'
                            
                            if prop.get('rent') and prop.get('locality'):
                                properties.append(prop)
                                page_properties += 1
                        except Exception as e:
                            print(f"    Error parsing property card: {e}")
                            continue
                            
    except Exception as e:
        import traceback
        print(f"\n❌ Error during scraping: {e}")
        print(traceback.format_exc())
    
    print(f"\n{'='*60}")
    print(f"SCRAPING SUMMARY")
    print(f"{'='*60}")
    print(f"✅ Total properties scraped: {len(properties)}")
    
    return properties


def preprocess_data(df):
    """
    DATA PREPROCESSING AND CLEANING
    """
    print("\n" + "="*60)
    print("DATA PREPROCESSING AND CLEANING")
    print("="*60)
    
    initial_count = len(df)
    print(f"\n📊 Initial dataset size: {initial_count} properties")
    
    # Step 1: Remove duplicates
    print("\n1. Removing duplicates...")
    df = df.drop_duplicates(subset=['title', 'rent', 'locality'], keep='first')
    print(f"  Removed {initial_count - len(df)} duplicate entries")
    
    # Step 2: Clean locality names
    print("\n2. Cleaning locality names...")
    df['locality'] = df['locality'].str.replace(r'\s+', ' ', regex=True)
    df['locality'] = df['locality'].str.strip().str.title()
    df['locality'] = df['locality'].replace(['', 'None', 'Unknown'], pd.NA)
    invalid_localities = df['locality'].isna().sum()
    print(f"  Found {invalid_localities} invalid locality entries")
    
    # Step 3: Filter valid rent ranges
    print("\n3. Filtering rent outliers...")
    before_filter = len(df)
    df = df[(df['rent'] >= 5000) & (df['rent'] <= 500000)]
    print(f"  Removed {before_filter - len(df)} properties with unrealistic rent")
    print(f"  Rent range: ₹{df['rent'].min():,.0f} - ₹{df['rent'].max():,.0f}")
    
    # Step 4: Handle missing values
    print("\n4. Handling missing values...")
    # Deposit: assume 2 months rent if missing
    missing_deposit = df['deposit'].isna().sum()
    df['deposit'] = df['deposit'].fillna(df['rent'] * 2)
    print(f"  Filled {missing_deposit} missing deposit values (2x rent)")
    
    # Other fields
    df['furnishing'] = df['furnishing'].fillna('Not Specified')
    df['contact_type'] = df['contact_type'].fillna('Not Specified')
    df['area'] = df['area'].fillna('Not Specified')
    
    # Step 5: Remove rows with critical missing values
    print("\n5. Removing incomplete records...")
    before_drop = len(df)
    df = df.dropna(subset=['locality', 'rent', 'bhk'])
    print(f"  Removed {before_drop - len(df)} records with missing critical data")
    
    # Step 6: Add IDs
    df['id'] = [f"prop_{i+1}" for i in range(len(df))]
    
    # Step 7: Data validation summary
    print("\n6. Data Quality Summary:")
    print(f"  ✓ Valid properties: {len(df)}")
    print(f"  ✓ Unique localities: {df['locality'].nunique()}")
    print(f"  ✓ BHK types: {df['bhk'].unique().tolist()}")
    print(f"  ✓ Data completeness: {(1 - df.isna().sum().sum() / (len(df) * len(df.columns))) * 100:.1f}%")
    
    return df

