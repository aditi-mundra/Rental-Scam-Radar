export interface Property {
  id: string;
  title: string;
  rent: number;
  deposit: number;
  bhk: string;
  area: string;
  locality: string;
  furnishing: string;
  contact_type: string;
  source?: string; // "sample" or "live"
  precomputed_scam_score?: number; // Precomputed score from CSV (0-100)
}

export const properties: Property[] = [
  // Koregaon Park - Premium locality
  { id: "1", title: "Luxury 3 BHK Apartment", rent: 45000, deposit: 90000, bhk: "3 BHK", area: "1800 sqft", locality: "Koregaon Park", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "2", title: "Modern 2 BHK Flat", rent: 32000, deposit: 64000, bhk: "2 BHK", area: "1200 sqft", locality: "Koregaon Park", furnishing: "Semi-Furnished", contact_type: "Broker" },
  { id: "3", title: "Spacious 4 BHK Villa", rent: 75000, deposit: 150000, bhk: "4 BHK", area: "2500 sqft", locality: "Koregaon Park", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "4", title: "SCAM: Cheap 3 BHK", rent: 12000, deposit: 5000, bhk: "3 BHK", area: "Not Specified", locality: "Koregaon Park", furnishing: "Fully-Furnished", contact_type: "Broker" },
  
  // Viman Nagar - IT Hub
  { id: "5", title: "2 BHK Near Airport", rent: 28000, deposit: 56000, bhk: "2 BHK", area: "1100 sqft", locality: "Viman Nagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "6", title: "1 BHK Compact Flat", rent: 18000, deposit: 36000, bhk: "1 BHK", area: "650 sqft", locality: "Viman Nagar", furnishing: "Semi-Furnished", contact_type: "Broker" },
  { id: "7", title: "3 BHK Premium", rent: 38000, deposit: 76000, bhk: "3 BHK", area: "1600 sqft", locality: "Viman Nagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "8", title: "Affordable 2 BHK", rent: 25000, deposit: 50000, bhk: "2 BHK", area: "1000 sqft", locality: "Viman Nagar", furnishing: "Unfurnished", contact_type: "Owner" },
  
  // Hinjewadi - IT Park area
  { id: "9", title: "2 BHK IT Professional", rent: 22000, deposit: 44000, bhk: "2 BHK", area: "1050 sqft", locality: "Hinjewadi", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "10", title: "1 BHK Studio", rent: 14000, deposit: 28000, bhk: "1 BHK", area: "550 sqft", locality: "Hinjewadi", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "11", title: "3 BHK Spacious", rent: 30000, deposit: 60000, bhk: "3 BHK", area: "1400 sqft", locality: "Hinjewadi", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "12", title: "SCAM: Too Cheap 2 BHK", rent: 8000, deposit: 4000, bhk: "2 BHK", area: "Not Specified", locality: "Hinjewadi", furnishing: "Fully-Furnished", contact_type: "Broker" },
  
  // Baner - Residential & Commercial
  { id: "13", title: "Premium 3 BHK", rent: 35000, deposit: 70000, bhk: "3 BHK", area: "1500 sqft", locality: "Baner", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "14", title: "2 BHK Family Home", rent: 26000, deposit: 52000, bhk: "2 BHK", area: "1100 sqft", locality: "Baner", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "15", title: "Luxury 4 BHK Penthouse", rent: 65000, deposit: 130000, bhk: "4 BHK", area: "2200 sqft", locality: "Baner", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "16", title: "1 BHK Bachelor Pad", rent: 15000, deposit: 30000, bhk: "1 BHK", area: "600 sqft", locality: "Baner", furnishing: "Unfurnished", contact_type: "Owner" },
  
  // Wakad - Growing locality
  { id: "17", title: "2 BHK Modern Flat", rent: 20000, deposit: 40000, bhk: "2 BHK", area: "950 sqft", locality: "Wakad", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "18", title: "3 BHK Spacious", rent: 28000, deposit: 56000, bhk: "3 BHK", area: "1350 sqft", locality: "Wakad", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "19", title: "1 BHK Affordable", rent: 12000, deposit: 24000, bhk: "1 BHK", area: "500 sqft", locality: "Wakad", furnishing: "Unfurnished", contact_type: "Owner" },
  { id: "20", title: "2 BHK Budget Friendly", rent: 18000, deposit: 36000, bhk: "2 BHK", area: "900 sqft", locality: "Wakad", furnishing: "Semi-Furnished", contact_type: "Owner" },
  
  // Kharadi - IT Hub
  { id: "21", title: "3 BHK Premium IT Hub", rent: 36000, deposit: 72000, bhk: "3 BHK", area: "1550 sqft", locality: "Kharadi", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "22", title: "2 BHK Modern", rent: 27000, deposit: 54000, bhk: "2 BHK", area: "1050 sqft", locality: "Kharadi", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "23", title: "1 BHK Compact", rent: 16000, deposit: 32000, bhk: "1 BHK", area: "600 sqft", locality: "Kharadi", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "24", title: "4 BHK Luxury", rent: 55000, deposit: 110000, bhk: "4 BHK", area: "2000 sqft", locality: "Kharadi", furnishing: "Fully-Furnished", contact_type: "Owner" },
  
  // Aundh - Premium locality
  { id: "25", title: "3 BHK Spacious Flat", rent: 38000, deposit: 76000, bhk: "3 BHK", area: "1600 sqft", locality: "Aundh", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "26", title: "2 BHK Premium", rent: 30000, deposit: 60000, bhk: "2 BHK", area: "1200 sqft", locality: "Aundh", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "27", title: "1 BHK Modern", rent: 18000, deposit: 36000, bhk: "1 BHK", area: "650 sqft", locality: "Aundh", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "28", title: "SCAM: Super Cheap 3 BHK", rent: 10000, deposit: 3000, bhk: "3 BHK", area: "Not Specified", locality: "Aundh", furnishing: "Fully-Furnished", contact_type: "Broker" },
  
  // Pimple Saudagar
  { id: "29", title: "2 BHK Family Flat", rent: 22000, deposit: 44000, bhk: "2 BHK", area: "1000 sqft", locality: "Pimple Saudagar", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "30", title: "3 BHK Spacious", rent: 32000, deposit: 64000, bhk: "3 BHK", area: "1450 sqft", locality: "Pimple Saudagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "31", title: "1 BHK Budget", rent: 13000, deposit: 26000, bhk: "1 BHK", area: "550 sqft", locality: "Pimple Saudagar", furnishing: "Unfurnished", contact_type: "Broker" },
  { id: "32", title: "2 BHK Modern", rent: 24000, deposit: 48000, bhk: "2 BHK", area: "1050 sqft", locality: "Pimple Saudagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  
  // Magarpatta - IT City
  { id: "33", title: "3 BHK IT City", rent: 40000, deposit: 80000, bhk: "3 BHK", area: "1700 sqft", locality: "Magarpatta", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "34", title: "2 BHK Premium", rent: 31000, deposit: 62000, bhk: "2 BHK", area: "1150 sqft", locality: "Magarpatta", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "35", title: "1 BHK Studio", rent: 19000, deposit: 38000, bhk: "1 BHK", area: "700 sqft", locality: "Magarpatta", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "36", title: "4 BHK Luxury Villa", rent: 70000, deposit: 140000, bhk: "4 BHK", area: "2400 sqft", locality: "Magarpatta", furnishing: "Fully-Furnished", contact_type: "Owner" },
  
  // Hadapsar
  { id: "37", title: "2 BHK Affordable", rent: 19000, deposit: 38000, bhk: "2 BHK", area: "950 sqft", locality: "Hadapsar", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "38", title: "3 BHK Spacious", rent: 27000, deposit: 54000, bhk: "3 BHK", area: "1300 sqft", locality: "Hadapsar", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "39", title: "1 BHK Compact", rent: 12000, deposit: 24000, bhk: "1 BHK", area: "500 sqft", locality: "Hadapsar", furnishing: "Unfurnished", contact_type: "Owner" },
  { id: "40", title: "2 BHK Modern", rent: 21000, deposit: 42000, bhk: "2 BHK", area: "1000 sqft", locality: "Hadapsar", furnishing: "Semi-Furnished", contact_type: "Owner" },
  
  // Pimpri Chinchwad
  { id: "41", title: "2 BHK Budget", rent: 17000, deposit: 34000, bhk: "2 BHK", area: "900 sqft", locality: "Pimpri Chinchwad", furnishing: "Unfurnished", contact_type: "Owner" },
  { id: "42", title: "3 BHK Family", rent: 25000, deposit: 50000, bhk: "3 BHK", area: "1250 sqft", locality: "Pimpri Chinchwad", furnishing: "Semi-Furnished", contact_type: "Broker" },
  { id: "43", title: "1 BHK Small", rent: 11000, deposit: 22000, bhk: "1 BHK", area: "450 sqft", locality: "Pimpri Chinchwad", furnishing: "Unfurnished", contact_type: "Owner" },
  { id: "44", title: "2 BHK Standard", rent: 19000, deposit: 38000, bhk: "2 BHK", area: "950 sqft", locality: "Pimpri Chinchwad", furnishing: "Semi-Furnished", contact_type: "Owner" },
  
  // Deccan Gymkhana
  { id: "45", title: "3 BHK Heritage", rent: 42000, deposit: 84000, bhk: "3 BHK", area: "1650 sqft", locality: "Deccan Gymkhana", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "46", title: "2 BHK Premium", rent: 33000, deposit: 66000, bhk: "2 BHK", area: "1200 sqft", locality: "Deccan Gymkhana", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "47", title: "1 BHK Central", rent: 20000, deposit: 40000, bhk: "1 BHK", area: "700 sqft", locality: "Deccan Gymkhana", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "48", title: "4 BHK Bungalow", rent: 80000, deposit: 160000, bhk: "4 BHK", area: "2800 sqft", locality: "Deccan Gymkhana", furnishing: "Fully-Furnished", contact_type: "Owner" },
  
  // Kalyani Nagar
  { id: "49", title: "3 BHK Luxury", rent: 43000, deposit: 86000, bhk: "3 BHK", area: "1750 sqft", locality: "Kalyani Nagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "50", title: "2 BHK Modern", rent: 32000, deposit: 64000, bhk: "2 BHK", area: "1200 sqft", locality: "Kalyani Nagar", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "51", title: "SCAM: Unbelievable Deal", rent: 9000, deposit: 5000, bhk: "2 BHK", area: "Not Specified", locality: "Kalyani Nagar", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "52", title: "1 BHK Premium", rent: 19000, deposit: 38000, bhk: "1 BHK", area: "680 sqft", locality: "Kalyani Nagar", furnishing: "Fully-Furnished", contact_type: "Owner" },
  
  // High-risk test properties with various red flags
  { 
    id: "scam_1", 
    title: "URGENT: Luxury 3 BHK - Foreign Owner - Pay Cash Only", 
    rent: 15000,  // Suspiciously low for luxury
    deposit: 5000, // Very low deposit
    bhk: "3 BHK", 
    area: "Not Specified", 
    locality: "Koregaon Park", 
    furnishing: "Fully-Furnished", 
    contact_type: "Broker",
    precomputed_scam_score: 95  // High risk score
  },
  { 
    id: "scam_2", 
    title: "Quick Deal: Premium 4 BHK Below Market Price - Book Today", 
    rent: 25000,  // Too low for 4BHK
    deposit: 10000,  // Suspicious deposit
    bhk: "4 BHK", 
    area: "2500 sqft", 
    locality: "Kalyani Nagar", 
    furnishing: "Fully-Furnished", 
    contact_type: "Broker",
    precomputed_scam_score: 88  // High risk score
  },
  // Additional properties for variety
  { id: "53", title: "5 BHK Penthouse", rent: 95000, deposit: 190000, bhk: "5 BHK", area: "3200 sqft", locality: "Koregaon Park", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "54", title: "2 BHK Garden View", rent: 29000, deposit: 58000, bhk: "2 BHK", area: "1150 sqft", locality: "Baner", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "55", title: "3 BHK Corner Flat", rent: 34000, deposit: 68000, bhk: "3 BHK", area: "1500 sqft", locality: "Wakad", furnishing: "Semi-Furnished", contact_type: "Broker" },
  { id: "56", title: "1 BHK Near Metro", rent: 17000, deposit: 34000, bhk: "1 BHK", area: "620 sqft", locality: "Kharadi", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "57", title: "4 BHK Duplex", rent: 68000, deposit: 136000, bhk: "4 BHK", area: "2350 sqft", locality: "Aundh", furnishing: "Fully-Furnished", contact_type: "Owner" },
  { id: "58", title: "2 BHK Terrace", rent: 26000, deposit: 52000, bhk: "2 BHK", area: "1100 sqft", locality: "Viman Nagar", furnishing: "Semi-Furnished", contact_type: "Owner" },
  { id: "59", title: "3 BHK Lake View", rent: 45000, deposit: 90000, bhk: "3 BHK", area: "1800 sqft", locality: "Magarpatta", furnishing: "Fully-Furnished", contact_type: "Broker" },
  { id: "60", title: "1 BHK Cozy", rent: 14000, deposit: 28000, bhk: "1 BHK", area: "550 sqft", locality: "Hadapsar", furnishing: "Semi-Furnished", contact_type: "Owner" },
];
