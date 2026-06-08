"""
Generate sample_properties.csv with ~100 entries (80 legit, 20 fake)
Each entry includes precomputed_scam_score
"""
import pandas as pd
import random
import math
from pathlib import Path

# Pune localities
localities = [
    'Koregaon Park', 'Baner', 'Viman Nagar', 'Wakad', 'Kharadi',
    'Hinjewadi', 'Aundh', 'Kalyani Nagar', 'Hadapsar', 'Pimple Saudagar',
    'Magarpatta', 'Kothrud', 'Warje', 'Katraj', 'Kondhwa'
]

bhk_types = ['1 BHK', '2 BHK', '3 BHK', '4 BHK']
furnishing = ['Fully-Furnished', 'Semi-Furnished', 'Unfurnished']
contact_types = ['Owner', 'Broker']

# Suspicious keywords for fake listings
suspicious_keywords = ['urgent', 'no deposit', 'advance only', 'foreign owner', 'quick sale']

# Rent ranges by locality and BHK (realistic ranges)
rent_ranges = {
    'Koregaon Park': {'1 BHK': (18000, 35000), '2 BHK': (35000, 65000), '3 BHK': (55000, 95000), '4 BHK': (80000, 120000)},
    'Baner': {'1 BHK': (15000, 28000), '2 BHK': (28000, 45000), '3 BHK': (40000, 70000), '4 BHK': (65000, 100000)},
    'Viman Nagar': {'1 BHK': (14000, 25000), '2 BHK': (25000, 40000), '3 BHK': (38000, 65000), '4 BHK': (60000, 90000)},
    'Wakad': {'1 BHK': (12000, 22000), '2 BHK': (22000, 35000), '3 BHK': (32000, 55000), '4 BHK': (50000, 80000)},
    'Kharadi': {'1 BHK': (13000, 24000), '2 BHK': (24000, 38000), '3 BHK': (35000, 60000), '4 BHK': (55000, 85000)},
    'Hinjewadi': {'1 BHK': (11000, 20000), '2 BHK': (20000, 32000), '3 BHK': (30000, 50000), '4 BHK': (48000, 75000)},
    'Aundh': {'1 BHK': (15000, 28000), '2 BHK': (28000, 45000), '3 BHK': (40000, 70000), '4 BHK': (65000, 100000)},
    'Kalyani Nagar': {'1 BHK': (16000, 30000), '2 BHK': (30000, 50000), '3 BHK': (45000, 75000), '4 BHK': (70000, 110000)},
    'Hadapsar': {'1 BHK': (10000, 18000), '2 BHK': (18000, 30000), '3 BHK': (28000, 48000), '4 BHK': (45000, 70000)},
    'Pimple Saudagar': {'1 BHK': (11000, 20000), '2 BHK': (20000, 32000), '3 BHK': (30000, 50000), '4 BHK': (48000, 75000)},
}

# Default rent ranges if locality not found
default_rent_ranges = {'1 BHK': (12000, 25000), '2 BHK': (22000, 40000), '3 BHK': (32000, 60000), '4 BHK': (50000, 85000)}

def generate_area(bhk):
    """Generate realistic area based on BHK"""
    area_ranges = {
        '1 BHK': (500, 700),
        '2 BHK': (900, 1200),
        '3 BHK': (1300, 1800),
        '4 BHK': (1800, 2500)
    }
    area = random.randint(*area_ranges.get(bhk, (500, 1500)))
    return f"{area} sqft"

def calculate_precomputed_scam_score(prop):
    """Calculate scam score based on property characteristics"""
    score = 0
    
    # Check rent (too low = suspicious)
    locality = prop['locality']
    bhk = prop['bhk']
    rent = prop['rent']
    
    if locality in rent_ranges and bhk in rent_ranges[locality]:
        min_rent, max_rent = rent_ranges[locality][bhk]
        avg_rent = (min_rent + max_rent) / 2
        
        # If rent is 30%+ below average
        if rent < avg_rent * 0.7:
            deviation = ((avg_rent - rent) / avg_rent) * 100
            score += min(40, int(deviation / 2))
    
    # Check deposit ratio
    if prop['rent'] > 0:
        deposit_ratio = prop['deposit'] / prop['rent']
        if deposit_ratio < 0.5:
            score += 20
        elif deposit_ratio > 4:
            score += 10
    
    # Missing area
    if prop['area'] == 'Not Specified':
        score += 10
    
    # Suspicious keywords in title
    title_lower = prop['title'].lower()
    for keyword in suspicious_keywords:
        if keyword in title_lower:
            score += 20
            break
    
    # Extremely low rent
    if rent < 10000:
        score += 15
    
    # Broker + other flags
    if prop['contact_type'] == 'Broker' and score > 30:
        score += 5
    
    return min(100, score)

def generate_legitimate_property(i):
    """Generate a legitimate property"""
    locality = random.choice(localities)
    bhk = random.choice(bhk_types)
    
    # Get realistic rent range
    if locality in rent_ranges and bhk in rent_ranges[locality]:
        min_rent, max_rent = rent_ranges[locality][bhk]
    else:
        min_rent, max_rent = default_rent_ranges[bhk]
    
    rent = random.randint(min_rent, max_rent)
    deposit = rent * random.uniform(1.5, 3.0)  # Normal deposit range
    
    titles = [
        f"{bhk} Apartment in {locality}",
        f"{bhk} Flat in {locality}",
        f"{bhk} Modern Flat in {locality}",
        f"{bhk} Spacious Apartment in {locality}",
        f"{bhk} Family Home in {locality}",
    ]
    
    return {
        'id': f'sample_{i}',
        'title': random.choice(titles),
        'rent': rent,
        'deposit': int(deposit),
        'bhk': bhk,
        'area': generate_area(bhk),
        'locality': locality,
        'furnishing': random.choice(furnishing),
        'contact_type': random.choice(contact_types),
        'source': 'sample',
        'precomputed_scam_score': 0  # Will be calculated
    }

def generate_fake_property(i):
    """Generate a fake/scam property"""
    locality = random.choice(localities)
    bhk = random.choice(bhk_types)
    
    # Get realistic rent range but make it suspiciously low
    if locality in rent_ranges and bhk in rent_ranges[locality]:
        min_rent, max_rent = rent_ranges[locality][bhk]
        # Make rent 40-60% below minimum
        rent = int(min_rent * random.uniform(0.4, 0.6))
    else:
        min_rent, _ = default_rent_ranges[bhk]
        rent = int(min_rent * random.uniform(0.4, 0.6))
    
    # Suspiciously low deposit
    deposit = int(rent * random.uniform(0.3, 0.6))
    
    # Add suspicious keywords
    keyword = random.choice(suspicious_keywords)
    titles = [
        f"URGENT! {bhk} in {locality} - {keyword.upper()}",
        f"Cheap {bhk} {locality} - {keyword}",
        f"{bhk} {locality} - {keyword} - No deposit",
        f"Quick Sale {bhk} {locality}",
    ]
    
    # Sometimes missing area
    area = 'Not Specified' if random.random() > 0.3 else generate_area(bhk)
    
    return {
        'id': f'sample_{i}',
        'title': random.choice(titles),
        'rent': rent,
        'deposit': deposit,
        'bhk': bhk,
        'area': area,
        'locality': locality,
        'furnishing': random.choice(furnishing),
        'contact_type': 'Broker' if random.random() > 0.3 else 'Owner',  # More brokers in scams
        'source': 'sample',
        'precomputed_scam_score': 0  # Will be calculated
    }

# Generate properties
properties = []

# Generate 80 legitimate properties
for i in range(1, 81):
    prop = generate_legitimate_property(i)
    properties.append(prop)

# Generate 20 fake properties
for i in range(81, 101):
    prop = generate_fake_property(i)
    properties.append(prop)

# Calculate precomputed scam scores
for prop in properties:
    prop['precomputed_scam_score'] = calculate_precomputed_scam_score(prop)

# Create DataFrame
df = pd.DataFrame(properties)

# Ensure data directory exists
data_dir = Path(__file__).parent / "data"
data_dir.mkdir(exist_ok=True)

# Save to CSV
csv_file = data_dir / "sample_properties.csv"
df.to_csv(csv_file, index=False)

print(f"✅ Generated {len(properties)} sample properties")
print(f"   - Legitimate: 80")
print(f"   - Fake/Scam: 20")
print(f"   - Saved to: {csv_file.absolute()}")
print(f"\n📊 Scam Score Distribution:")
print(f"   - Low (0-30): {len([p for p in properties if p['precomputed_scam_score'] < 30])}")
print(f"   - Medium (30-60): {len([p for p in properties if 30 <= p['precomputed_scam_score'] < 60])}")
print(f"   - High (60-85): {len([p for p in properties if 60 <= p['precomputed_scam_score'] <= 85])}")
print(f"   - Severe (>85): {len([p for p in properties if p['precomputed_scam_score'] > 85])}")

