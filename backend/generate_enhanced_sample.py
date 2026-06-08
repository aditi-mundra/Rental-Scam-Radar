"""
Generate enhanced sample_properties.csv with better distribution of scam scores
More listings with high scores (50+, 75+, 90+) for demonstration
"""
import csv
from pathlib import Path

# Ensure data directory exists
data_dir = Path(__file__).parent / "data"
data_dir.mkdir(exist_ok=True)

# Sample properties with varied scam scores
properties = []

# === LEGITIMATE PROPERTIES (Low Risk: 0-30) ===
legit_properties = [
    # Low risk (0-15)
    {"id": "sample_1", "title": "2 BHK Apartment in Viman Nagar", "rent": 28000, "deposit": 56000, "bhk": "2 BHK", "area": "1100 sqft", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 5},
    {"id": "sample_2", "title": "3 BHK Flat in Koregaon Park", "rent": 45000, "deposit": 90000, "bhk": "3 BHK", "area": "1800 sqft", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 8},
    {"id": "sample_3", "title": "1 BHK Compact Flat in Hinjewadi", "rent": 14000, "deposit": 28000, "bhk": "1 BHK", "area": "550 sqft", "locality": "Hinjewadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 12},
    {"id": "sample_4", "title": "2 BHK Modern Flat in Baner", "rent": 26000, "deposit": 52000, "bhk": "2 BHK", "area": "1100 sqft", "locality": "Baner", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 6},
    {"id": "sample_5", "title": "3 BHK Spacious in Wakad", "rent": 28000, "deposit": 56000, "bhk": "3 BHK", "area": "1350 sqft", "locality": "Wakad", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 15},
    {"id": "sample_6", "title": "4 BHK Luxury Villa in Kharadi", "rent": 55000, "deposit": 110000, "bhk": "4 BHK", "area": "2000 sqft", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 3},
    {"id": "sample_7", "title": "1 BHK Affordable in Aundh", "rent": 15000, "deposit": 30000, "bhk": "1 BHK", "area": "600 sqft", "locality": "Aundh", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 10},
    {"id": "sample_8", "title": "2 BHK Near Airport in Viman Nagar", "rent": 28000, "deposit": 56000, "bhk": "2 BHK", "area": "1100 sqft", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 5},
    {"id": "sample_9", "title": "3 BHK Premium in Kharadi", "rent": 36000, "deposit": 72000, "bhk": "3 BHK", "area": "1550 sqft", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 7},
    {"id": "sample_10", "title": "2 BHK Budget Friendly in Wakad", "rent": 18000, "deposit": 36000, "bhk": "2 BHK", "area": "900 sqft", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 11},
    {"id": "sample_11", "title": "1 BHK Studio in Viman Nagar", "rent": 18000, "deposit": 36000, "bhk": "1 BHK", "area": "650 sqft", "locality": "Viman Nagar", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 13},
    {"id": "sample_12", "title": "3 BHK IT Professional in Kharadi", "rent": 30000, "deposit": 60000, "bhk": "3 BHK", "area": "1400 sqft", "locality": "Kharadi", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 9},
    {"id": "sample_13", "title": "4 BHK Penthouse in Baner", "rent": 65000, "deposit": 130000, "bhk": "4 BHK", "area": "2200 sqft", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 4},
    {"id": "sample_14", "title": "2 BHK Family Home in Wakad", "rent": 20000, "deposit": 40000, "bhk": "2 BHK", "area": "950 sqft", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 11},
    {"id": "sample_15", "title": "1 BHK Bachelor Pad in Aundh", "rent": 15000, "deposit": 30000, "bhk": "1 BHK", "area": "600 sqft", "locality": "Aundh", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 10},
    {"id": "sample_16", "title": "3 BHK Modern in Baner", "rent": 35000, "deposit": 70000, "bhk": "3 BHK", "area": "1500 sqft", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 6},
    {"id": "sample_17", "title": "2 BHK Near IT Park in Hinjewadi", "rent": 22000, "deposit": 44000, "bhk": "2 BHK", "area": "1050 sqft", "locality": "Hinjewadi", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 12},
    {"id": "sample_18", "title": "1 BHK Compact in Wakad", "rent": 12000, "deposit": 24000, "bhk": "1 BHK", "area": "500 sqft", "locality": "Wakad", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 14},
    {"id": "sample_19", "title": "2 BHK Apartment in Kalyani Nagar", "rent": 32000, "deposit": 64000, "bhk": "2 BHK", "area": "1150 sqft", "locality": "Kalyani Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 4},
    {"id": "sample_20", "title": "3 BHK Flat in Hadapsar", "rent": 25000, "deposit": 50000, "bhk": "3 BHK", "area": "1450 sqft", "locality": "Hadapsar", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 16},
    {"id": "sample_21", "title": "1 BHK in Pimple Saudagar", "rent": 14000, "deposit": 28000, "bhk": "1 BHK", "area": "580 sqft", "locality": "Pimple Saudagar", "furnishing": "Unfurnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 15},
    {"id": "sample_22", "title": "4 BHK Villa in Koregaon Park", "rent": 75000, "deposit": 150000, "bhk": "4 BHK", "area": "2300 sqft", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 2},
    {"id": "sample_23", "title": "2 BHK Modern in Kharadi", "rent": 24000, "deposit": 48000, "bhk": "2 BHK", "area": "1050 sqft", "locality": "Kharadi", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 10},
    {"id": "sample_24", "title": "3 BHK Spacious in Wakad", "rent": 30000, "deposit": 60000, "bhk": "3 BHK", "area": "1500 sqft", "locality": "Wakad", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 8},
    {"id": "sample_25", "title": "1 BHK Affordable in Aundh", "rent": 16000, "deposit": 32000, "bhk": "1 BHK", "area": "620 sqft", "locality": "Aundh", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 9},
    {"id": "sample_26", "title": "2 BHK Family Home in Baner", "rent": 29000, "deposit": 58000, "bhk": "2 BHK", "area": "1120 sqft", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 6},
    {"id": "sample_27", "title": "3 BHK Premium in Viman Nagar", "rent": 38000, "deposit": 76000, "bhk": "3 BHK", "area": "1600 sqft", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 7},
    {"id": "sample_28", "title": "4 BHK Luxury in Kharadi", "rent": 60000, "deposit": 120000, "bhk": "4 BHK", "area": "2100 sqft", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 3},
    {"id": "sample_29", "title": "2 BHK Near Metro in Wakad", "rent": 22000, "deposit": 44000, "bhk": "2 BHK", "area": "1000 sqft", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 12},
    {"id": "sample_30", "title": "1 BHK Studio in Hinjewadi", "rent": 15000, "deposit": 30000, "bhk": "1 BHK", "area": "600 sqft", "locality": "Hinjewadi", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 11},
    {"id": "sample_31", "title": "3 BHK Modern Flat in Baner", "rent": 34000, "deposit": 68000, "bhk": "3 BHK", "area": "1480 sqft", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 7},
    {"id": "sample_32", "title": "2 BHK Apartment in Kalyani Nagar", "rent": 31000, "deposit": 62000, "bhk": "2 BHK", "area": "1140 sqft", "locality": "Kalyani Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 5},
    {"id": "sample_33", "title": "4 BHK Penthouse in Koregaon Park", "rent": 80000, "deposit": 160000, "bhk": "4 BHK", "area": "2400 sqft", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 2},
    {"id": "sample_34", "title": "1 BHK Compact in Hadapsar", "rent": 12000, "deposit": 24000, "bhk": "1 BHK", "area": "550 sqft", "locality": "Hadapsar", "furnishing": "Unfurnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 16},
    {"id": "sample_35", "title": "3 BHK Spacious in Kharadi", "rent": 32000, "deposit": 64000, "bhk": "3 BHK", "area": "1520 sqft", "locality": "Kharadi", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 9},
    {"id": "sample_36", "title": "2 BHK Family Home in Wakad", "rent": 20000, "deposit": 40000, "bhk": "2 BHK", "area": "960 sqft", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 11},
    {"id": "sample_37", "title": "1 BHK Affordable in Aundh", "rent": 15500, "deposit": 31000, "bhk": "1 BHK", "area": "610 sqft", "locality": "Aundh", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 10},
    {"id": "sample_38", "title": "3 BHK Premium in Viman Nagar", "rent": 36000, "deposit": 72000, "bhk": "3 BHK", "area": "1580 sqft", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 7},
    {"id": "sample_39", "title": "2 BHK Modern in Baner", "rent": 27000, "deposit": 54000, "bhk": "2 BHK", "area": "1080 sqft", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 6},
    {"id": "sample_40", "title": "4 BHK Villa in Kharadi", "rent": 58000, "deposit": 116000, "bhk": "4 BHK", "area": "2050 sqft", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 4},
]

# === MEDIUM RISK PROPERTIES (30-60) ===
medium_risk_properties = [
    # Medium risk (30-45) - Some concerns
    {"id": "sample_41", "title": "1 BHK Studio in Wakad", "rent": 13500, "deposit": 27000, "bhk": "1 BHK", "area": "590 sqft", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 35},
    {"id": "sample_42", "title": "2 BHK Budget in Hinjewadi", "rent": 19000, "deposit": 30000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Hinjewadi", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 42},
    {"id": "sample_43", "title": "3 BHK Spacious in Kalyani Nagar", "rent": 39000, "deposit": 78000, "bhk": "3 BHK", "area": "1590 sqft", "locality": "Kalyani Nagar", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 38},
    {"id": "sample_44", "title": "1 BHK Affordable in Hadapsar", "rent": 11500, "deposit": 23000, "bhk": "1 BHK", "area": "560 sqft", "locality": "Hadapsar", "furnishing": "Unfurnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 40},
    {"id": "sample_45", "title": "2 BHK Modern in Pimple Saudagar", "rent": 19000, "deposit": 38000, "bhk": "2 BHK", "area": "990 sqft", "locality": "Pimple Saudagar", "furnishing": "Semi-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 36},
    {"id": "sample_46", "title": "3 BHK Premium in Koregaon Park", "rent": 41000, "deposit": 82000, "bhk": "3 BHK", "area": "1760 sqft", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 33},
    
    # Medium-High risk (45-60) - More suspicious
    {"id": "sample_47", "title": "Cheap 2 BHK in Wakad - Quick Sale", "rent": 15000, "deposit": 25000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Wakad", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 52},
    {"id": "sample_48", "title": "1 BHK Affordable in Aundh", "rent": 14500, "deposit": 20000, "bhk": "1 BHK", "area": "590 sqft", "locality": "Aundh", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 48},
    {"id": "sample_49", "title": "3 BHK Spacious in Kharadi", "rent": 33000, "deposit": 50000, "bhk": "3 BHK", "area": "1520 sqft", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Owner", "source": "sample", "precomputed_scam_score": 45},
    {"id": "sample_50", "title": "2 BHK Near IT Park - Low Deposit", "rent": 21000, "deposit": 28000, "bhk": "2 BHK", "area": "1040 sqft", "locality": "Hinjewadi", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 55},
]

# === HIGH RISK PROPERTIES (60-85) ===
high_risk_properties = [
    # High risk (60-75) - Multiple red flags
    {"id": "sample_51", "title": "URGENT! 2 BHK in Hinjewadi - no deposit", "rent": 12000, "deposit": 4000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Hinjewadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 68},
    {"id": "sample_52", "title": "Cheap 3 BHK Koregaon Park - advance only", "rent": 18000, "deposit": 5000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 72},
    {"id": "sample_53", "title": "URGENT! 1 BHK in Kharadi - advance only", "rent": 8500, "deposit": 2200, "bhk": "1 BHK", "area": "Not Specified", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 75},
    {"id": "sample_54", "title": "Quick Sale 2 BHK Wakad - no deposit", "rent": 11000, "deposit": 3000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 70},
    {"id": "sample_55", "title": "Cheap 4 BHK Baner - foreign owner", "rent": 28000, "deposit": 7000, "bhk": "4 BHK", "area": "Not Specified", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 65},
    {"id": "sample_56", "title": "URGENT! 3 BHK in Viman Nagar - no deposit", "rent": 16000, "deposit": 5000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 73},
    {"id": "sample_57", "title": "Cheap 2 BHK Hinjewadi - no deposit", "rent": 10000, "deposit": 2800, "bhk": "2 BHK", "area": "Not Specified", "locality": "Hinjewadi", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 78},
    {"id": "sample_58", "title": "Quick Sale 1 BHK Aundh - advance only", "rent": 8000, "deposit": 2500, "bhk": "1 BHK", "area": "Not Specified", "locality": "Aundh", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 76},
    {"id": "sample_59", "title": "URGENT! 4 BHK in Kalyani Nagar - no deposit", "rent": 32000, "deposit": 9500, "bhk": "4 BHK", "area": "Not Specified", "locality": "Kalyani Nagar", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 67},
    {"id": "sample_60", "title": "Cheap 3 BHK Wakad - foreign owner", "rent": 14000, "deposit": 4000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 74},
]

# === SEVERE RISK PROPERTIES (85-100) ===
severe_risk_properties = [
    # Severe risk (85-100) - Very likely scams
    {"id": "sample_61", "title": "URGENT! 2 BHK in Hinjewadi - no deposit - advance only", "rent": 8000, "deposit": 4000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Hinjewadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 88},
    {"id": "sample_62", "title": "Cheap 3 BHK Koregaon Park - no deposit - foreign owner", "rent": 12000, "deposit": 5000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Koregaon Park", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 92},
    {"id": "sample_63", "title": "URGENT! 1 BHK in Kharadi - advance only - quick sale", "rent": 5500, "deposit": 2200, "bhk": "1 BHK", "area": "Not Specified", "locality": "Kharadi", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 95},
    {"id": "sample_64", "title": "Quick Sale 2 BHK Wakad - no deposit - urgent", "rent": 10000, "deposit": 3000, "bhk": "2 BHK", "area": "Not Specified", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 89},
    {"id": "sample_65", "title": "URGENT! 4 BHK in Baner - no deposit - foreign owner", "rent": 28000, "deposit": 8500, "bhk": "4 BHK", "area": "Not Specified", "locality": "Baner", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 87},
    {"id": "sample_66", "title": "Cheap 3 BHK Viman Nagar - no deposit - advance only", "rent": 15000, "deposit": 5000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Viman Nagar", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 91},
    {"id": "sample_67", "title": "URGENT! 2 BHK Aundh - no deposit - quick sale", "rent": 7500, "deposit": 2500, "bhk": "2 BHK", "area": "Not Specified", "locality": "Aundh", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 93},
    {"id": "sample_68", "title": "Cheap 1 BHK Baner - advance only - foreign owner", "rent": 6000, "deposit": 2000, "bhk": "1 BHK", "area": "Not Specified", "locality": "Baner", "furnishing": "Unfurnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 96},
    {"id": "sample_69", "title": "URGENT! 4 BHK Kalyani Nagar - no deposit - advance only", "rent": 32000, "deposit": 9500, "bhk": "4 BHK", "area": "Not Specified", "locality": "Kalyani Nagar", "furnishing": "Fully-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 86},
    {"id": "sample_70", "title": "Quick Sale 3 BHK Wakad - no deposit - foreign owner - urgent", "rent": 13000, "deposit": 4000, "bhk": "3 BHK", "area": "Not Specified", "locality": "Wakad", "furnishing": "Semi-Furnished", "contact_type": "Broker", "source": "sample", "precomputed_scam_score": 94},
]

# Combine all properties
properties = legit_properties + medium_risk_properties + high_risk_properties + severe_risk_properties

# Write to CSV
csv_file = data_dir / "sample_properties.csv"
with open(csv_file, 'w', newline='', encoding='utf-8') as f:
    fieldnames = ['id', 'title', 'rent', 'deposit', 'bhk', 'area', 'locality', 'furnishing', 'contact_type', 'source', 'precomputed_scam_score']
    writer = csv.DictWriter(f, fieldnames=fieldnames)
    writer.writeheader()
    writer.writerows(properties)

# Print summary
print(f"Generated {len(properties)} sample properties")
print(f"   - Low Risk (0-30): {len(legit_properties)}")
print(f"   - Medium Risk (30-60): {len(medium_risk_properties)}")
print(f"   - High Risk (60-85): {len(high_risk_properties)}")
print(f"   - Severe Risk (85-100): {len(severe_risk_properties)}")
print(f"   - Saved to: {csv_file.absolute()}")

# Score distribution
score_ranges = {
    "0-15": 0,
    "16-30": 0,
    "31-50": 0,
    "51-75": 0,
    "76-90": 0,
    "91-100": 0
}

for prop in properties:
    score = prop['precomputed_scam_score']
    if score <= 15:
        score_ranges["0-15"] += 1
    elif score <= 30:
        score_ranges["16-30"] += 1
    elif score <= 50:
        score_ranges["31-50"] += 1
    elif score <= 75:
        score_ranges["51-75"] += 1
    elif score <= 90:
        score_ranges["76-90"] += 1
    else:
        score_ranges["91-100"] += 1

print(f"\nScam Score Distribution:")
for range_name, count in score_ranges.items():
    print(f"   - {range_name}: {count} properties")

