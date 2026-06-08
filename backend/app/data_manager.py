import pandas as pd
from pathlib import Path
from typing import List, Dict, Any
from app.models import Property
from app.sample_data import get_sample_properties
from app.ml_model import RentalPricePredictor

# Initialize ML model
predictor = RentalPricePredictor()


def load_sample_properties_csv() -> List[Property]:
    """Load properties from dataset.csv first, then fallback to sample_properties.csv"""
    dataset_csv = Path(__file__).parent.parent / "data" / "dataset.csv"
    sample_csv = Path(__file__).parent.parent / "data" / "sample_properties.csv"
    
    if dataset_csv.exists():
        try:
            df = pd.read_csv(dataset_csv)
            print(f"📊 Using enhanced dataset from dataset.csv")
            
            # Group by BHK and sample evenly
            bhk_groups = []
            for bhk in df['bedroom'].unique():
                if pd.notna(bhk):
                    bhk_df = df[df['bedroom'] == bhk]
                    # Sample size per BHK = 1000 / number of BHK types (rounded up)
                    sample_size = min(len(bhk_df), 1000 // len(df['bedroom'].unique()) + 1)
                    sampled = bhk_df.sample(n=sample_size, random_state=42)
                    bhk_groups.append(sampled)
            
            # Combine sampled groups
            df = pd.concat(bhk_groups).sample(frac=1, random_state=42).head(1000)
            print(f"📊 Sampled 1000 properties across all BHK types")
            
            properties = []
            for i, row in df.iterrows():
                try:
                    bhk = f"{int(row['bedroom'])} BHK" if pd.notna(row.get('bedroom')) else 'Not Specified'
                    area = str(row.get('area', '')) + ' sqft' if pd.notna(row.get('area')) and row.get('area') > 0 else 'Not Specified'
                    address = str(row.get('address', ''))
                    locality = address.split(',')[0] if ',' in address else address
                    
                    prop = Property(
                        id=f"data_{i+1}",
                        title=f"{bhk} in {locality}",
                        rent=float(row.get('rent', 0)),
                        deposit=float(row.get('deposit_amt', 0)) if pd.notna(row.get('deposit_amt')) else 0,
                        bhk=bhk,
                        area=area,
                        locality=locality,
                        furnishing=str(row.get('furnishing', 'Not Specified')),
                        contact_type='Owner',  # Default since dataset doesn't specify
                        source='dataset',
                        # Enhanced features
                        bedroom=int(row['bedroom']) if pd.notna(row.get('bedroom')) else None,
                        bathrooms=int(row['bathrooms']) if pd.notna(row.get('bathrooms')) else None,
                        floor_number=int(row['floor_number']) if pd.notna(row.get('floor_number')) else None,
                        floor_type=str(row.get('floor_type', None)),
                        gate_community=str(row.get('gate_community', None)),
                        parking=int(row['parking']) if pd.notna(row.get('parking')) else 0,
                        available_for=str(row.get('available_for', None)),
                        maintenance_amt=float(row['maintenance_amt']) if pd.notna(row.get('maintenance_amt')) else 0,
                        brok_amt=float(row['brok_amt']) if pd.notna(row.get('brok_amt')) else 0,
                        deposit_amt=float(row['deposit_amt']) if pd.notna(row.get('deposit_amt')) else None,
                        mnt_amt=float(row['mnt_amt']) if pd.notna(row.get('mnt_amt')) else 0,
                        propertyage=str(row.get('propertyage', None)),
                        powerbackup=int(row['powerbackup']) if pd.notna(row.get('powerbackup')) else 0
                    )
                    properties.append(prop)
                except Exception as e:
                    print(f"Error parsing dataset row: {e}")
                    continue
            print(f"✅ Loaded {len(properties)} properties from dataset.csv")
            return properties
        except Exception as e:
            print(f"❌ Error reading dataset.csv: {e}")
    
    # Fallback to sample_properties.csv
    if not sample_csv.exists():
        print(f"📋 sample_properties.csv not found at {sample_csv.absolute()}")
        return []
    
    try:
        df = pd.read_csv(sample_csv)
        
        if df.empty:
            return []
        
        properties = []
        for _, row in df.iterrows():
            try:
                prop = Property(
                    id=str(row.get('id', f"sample_{len(properties)+1}")),
                    title=str(row.get('title', '')),
                    rent=float(row.get('rent', 0)),
                    deposit=float(row.get('deposit', 0)),
                    bhk=str(row.get('bhk', '')),
                    area=str(row.get('area', 'Not Specified')),
                    locality=str(row.get('locality', '')),
                    furnishing=str(row.get('furnishing', 'Not Specified')),
                    contact_type=str(row.get('contact_type', 'Not Specified')),
                    source=str(row.get('source', 'sample')),
                    precomputed_scam_score=int(row.get('precomputed_scam_score', 0)) if pd.notna(row.get('precomputed_scam_score')) else None
                )
                properties.append(prop)
            except Exception as e:
                print(f"Error parsing sample property row: {e}")
                continue
        
        print(f"✅ Loaded {len(properties)} sample properties from CSV")
        return properties
    except Exception as e:
        print(f"❌ Error reading sample_properties.csv: {e}")
        import traceback
        traceback.print_exc()
        return []


def preprocess_dataset(df: pd.DataFrame) -> pd.DataFrame:
    """Preprocess the dataset to clean and validate data"""
    # Make a copy to avoid modifying original
    df = df.copy()
    
    # Fill missing numeric values with median
    numeric_cols = ['rent', 'deposit_amt', 'area', 'maintenance_amt', 'brok_amt']
    for col in numeric_cols:
        if col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='coerce')
            df[col] = df[col].fillna(df[col].median())
    
    # Set minimum values for key fields
    df['rent'] = df['rent'].apply(lambda x: max(x, 5000))  # Minimum rent
    df['deposit_amt'] = df.apply(lambda row: max(row['deposit_amt'], row['rent']) if pd.notna(row['deposit_amt']) else row['rent'] * 2, axis=1)
    
    # Clean and standardize text fields
    if 'address' in df.columns:
        df['locality'] = df['address'].apply(lambda x: str(x).split(',')[0] if pd.notna(x) else 'Unknown')
    
    # Remove outliers
    def remove_outliers(df, column):
        Q1 = df[column].quantile(0.25)
        Q3 = df[column].quantile(0.75)
        IQR = Q3 - Q1
        lower_bound = Q1 - 1.5 * IQR
        upper_bound = Q3 + 1.5 * IQR
        df[column] = df[column].clip(lower=lower_bound, upper=upper_bound)
        return df
    
    df = remove_outliers(df, 'rent')
    if 'area' in df.columns:
        df = remove_outliers(df, 'area')
    
    return df

def calculate_initial_risk_score(row: pd.Series, df: pd.DataFrame, locality_stats: Dict) -> float:
    """Calculate initial risk score based on market analysis"""
    risk_score = 0
    
    # Get locality stats
    locality = row['locality'] if pd.notna(row.get('locality')) else ''
    loc_stats = locality_stats.get(locality, {})
    avg_rent = loc_stats.get('avg_rent', 0)
    std_rent = loc_stats.get('std_rent', 0)
    
    if avg_rent > 0 and std_rent > 0:
        # Check for price anomalies
        if row['rent'] < avg_rent * 0.5:  # More than 50% below average
            risk_score += 50  # Increased from 40
        elif row['rent'] < avg_rent * 0.7:  # 30-50% below average
            risk_score += 35  # Increased from 25
        elif row['rent'] < avg_rent * 0.8:  # 20-30% below average
            risk_score += 25
        
        # Check deposit anomalies
        deposit = row.get('deposit_amt', row.get('deposit', 0))
        if deposit < row['rent']:  # Deposit less than rent
            risk_score += 30  # Increased from 20
        elif deposit < row['rent'] * 1.5:  # Deposit less than 1.5x rent
            risk_score += 20
        
        # Calculate Z-score for rent
        z_score = (row['rent'] - avg_rent) / std_rent
        if abs(z_score) > 2:  # Significant outlier
            risk_score += 15
    
    # Check missing information
    if pd.isna(row.get('area')) or str(row.get('area', '')).strip() == '':
        risk_score += 10
    
    # Contact type risk assessment
    contact_type = str(row.get('contact_type', '')).lower()
    if contact_type == 'not specified':
        risk_score += 25  # Significant risk for unspecified contact type
    elif contact_type == 'broker':
        # Higher risk for broker listings with suspicious patterns
        if row['rent'] < avg_rent * 0.7:
            risk_score += 20  # Increased risk for below-market broker listings
        if deposit < row['rent'] * 2:  # If deposit is less than 2x rent
            risk_score += 15
    elif contact_type == 'owner':
        # Lower baseline risk for owner listings, but still check for red flags
        if row['rent'] < avg_rent * 0.5:  # Very low rent from owner is suspicious
            risk_score += 30
    
    # Multiple red flags amplification
    red_flags = 0
    if row['rent'] < avg_rent * 0.7:
        red_flags += 1
    if deposit < row['rent']:
        red_flags += 1
    if pd.isna(row.get('area')):
        red_flags += 1
    if contact_type == 'not specified':
        red_flags += 1
    
    # Amplify risk if multiple red flags are present
    if red_flags >= 3:
        risk_score += 15  # Additional penalty for multiple red flags
    
    return min(risk_score, 100)

def load_properties(csv_file: Path, source: str = None) -> List[Property]:
    """Load properties from CSV file or dataset.csv
    
    Args:
        csv_file: Path to the CSV file
        source: If "sample", load from sample_properties.csv. If "live", load from dataset.csv.
    """
    # Cache the loaded properties in memory
    if not hasattr(load_properties, "_properties_cache"):
        load_properties._properties_cache = {}

    cache_key = f"{str(csv_file)}_{str(source)}"
    if cache_key in load_properties._properties_cache:
        print("📊 Using cached properties data")
        return load_properties._properties_cache[cache_key]

    # Try to use dataset.csv first
    dataset_csv = Path(__file__).parent.parent / "data" / "dataset.csv"
    if dataset_csv.exists():
        print(f"📊 Using enhanced dataset from dataset.csv")
        csv_file = dataset_csv
    # Fall back to sample data if needed
    elif source != "live":
        sample_csv = Path(__file__).parent.parent / "data" / "sample_properties.csv"
        if sample_csv.exists():
            print(f"📋 Using sample_properties.csv for demonstration")
            csv_file = sample_csv
            source = "sample"
    # If explicitly requesting sample data
    if source == "sample":
        return load_sample_properties_csv()
    
    # Check if CSV file exists and is readable
    if not csv_file.exists():
        # Return sample data if CSV doesn't exist
        print(f"📋 No CSV file found at {csv_file.absolute()}. Loading sample data...")
        return load_sample_properties_csv()
    
        # Try to read CSV file
    try:
        df = pd.read_csv(csv_file)
        
        # Check if CSV is empty or only has headers
        if df.empty or len(df) == 0:
            print(f"📋 CSV file is empty. Loading sample data...")
            return load_sample_properties_csv()

        # Handle dataset.csv format
        if 'bedroom' in df.columns:  # This indicates it's the enhanced dataset
            # Calculate locality statistics first
            locality_stats = {}
            for loc in df['locality'].unique():
                loc_df = df[df['locality'] == loc]
                if len(loc_df) >= 3:  # Need at least 3 properties for stats
                    locality_stats[loc] = {
                        'avg_rent': loc_df['rent'].mean(),
                        'std_rent': loc_df['rent'].std(),
                        'median_rent': loc_df['rent'].median()
                    }
            
            properties = []
            for i, row in df.iterrows():
                try:
                    # Extract area from address or use bedroom count
                    area = str(row.get('area', '')) + ' sqft' if pd.notna(row.get('area')) and row.get('area') > 0 else 'Not Specified'
                    bhk = f"{int(row['bedroom'])} BHK" if pd.notna(row.get('bedroom')) else 'Not Specified'
                    # Extract locality from address
                    address = str(row.get('address', ''))
                    locality = address.split(',')[0] if ',' in address else address
                    
                    # Calculate risk score
                    risk_score = calculate_initial_risk_score(row, df, locality_stats)
                    
                    prop = Property(
                        id=f"prop_{i+1}",
                        title=f"{bhk} in {locality}",
                        rent=float(row.get('rent', 0)),
                        deposit=float(row.get('deposit_amt', 0)),
                        bhk=bhk,
                        area=area,
                        locality=locality,
                        furnishing=str(row.get('furnishing', 'Not Specified')),
                        contact_type='Owner',  # Default to owner in dataset
                        precomputed_scam_score=int(risk_score),  # Add computed risk score
                        source='live',
                        # Enhanced features
                        bedroom=int(row['bedroom']) if pd.notna(row.get('bedroom')) else None,
                        bathrooms=int(row['bathrooms']) if pd.notna(row.get('bathrooms')) else None,
                        floor_number=int(row['floor_number']) if pd.notna(row.get('floor_number')) else None,
                        floor_type=str(row.get('floor_type', None)),
                        gate_community=str(row.get('gate_community', None)),
                        parking=int(row['parking']) if pd.notna(row.get('parking')) else 0,
                        available_for=str(row.get('available_for', None)),
                        maintenance_amt=float(row['maintenance_amt']) if pd.notna(row.get('maintenance_amt')) else 0,
                        brok_amt=float(row['brok_amt']) if pd.notna(row.get('brok_amt')) else 0,
                        deposit_amt=float(row['deposit_amt']) if pd.notna(row.get('deposit_amt')) else None,
                        mnt_amt=float(row['mnt_amt']) if pd.notna(row.get('mnt_amt')) else 0,
                        propertyage=str(row.get('propertyage', None)),
                        powerbackup=int(row['powerbackup']) if pd.notna(row.get('powerbackup')) else 0
                    )
                    properties.append(prop)
                except Exception as e:
                    print(f"Error parsing property row: {e}")
                    continue
        else:
            # Handle original format (sample_properties.csv or pune_rental_properties.csv)
            properties = []
            for _, row in df.iterrows():
                try:
                    prop = Property(
                        id=str(row.get('id', f"prop_{len(properties)+1}")),
                        title=str(row.get('title', '')),
                        rent=float(row.get('rent', 0)),
                        deposit=float(row.get('deposit', 0)),
                        bhk=str(row.get('bhk', '')),
                        area=str(row.get('area', 'Not Specified')),
                        locality=str(row.get('locality', '')),
                        furnishing=str(row.get('furnishing', 'Not Specified')),
                        contact_type=str(row.get('contact_type', 'Not Specified')),
                        source=str(row.get('source', 'live')),
                        precomputed_scam_score=int(row.get('precomputed_scam_score', 0)) if pd.notna(row.get('precomputed_scam_score', None)) else None
                    )
                    properties.append(prop)
                except Exception as e:
                    print(f"Error parsing property row: {e}")
                    continue        # If no valid properties were loaded, return sample data
        if len(properties) == 0:
            print(f"📋 No valid properties in CSV. Loading sample data...")
            return load_sample_properties_csv()
        
        print(f"✅ Loaded {len(properties)} properties from CSV")
        # Cache the loaded properties
        load_properties._properties_cache[cache_key] = properties
        return properties
        
    except PermissionError as e:
        print(f"⚠️ Permission error reading CSV file: {e}")
        print(f"   File may be open in another program. Loading sample data...")
        return load_sample_properties_csv()
    except Exception as e:
        print(f"❌ Error reading CSV file: {e}")
        print(f"   Loading sample data as fallback...")
        import traceback
        traceback.print_exc()
        return load_sample_properties_csv()


def _load_sample_data() -> List[Property]:
    """Helper function to load sample data (fallback to Python function if CSV not available)"""
    # Try CSV first
    csv_data = load_sample_properties_csv()
    if csv_data:
        return csv_data
    
    # Fallback to Python function
    try:
        sample_data = get_sample_properties()
        properties = []
        for prop_dict in sample_data:
            try:
                prop = Property(**prop_dict)
                properties.append(prop)
            except Exception as e:
                print(f"Error parsing sample property: {e}")
                continue
        print(f"✅ Loaded {len(properties)} sample properties from Python function")
        return properties
    except Exception as e:
        print(f"❌ Error loading sample data: {e}")
        import traceback
        traceback.print_exc()
        return []


def save_properties(df: pd.DataFrame, csv_file: Path):
    """Save properties DataFrame to CSV (replaces any existing data including sample data)"""
    import os
    import time
    
    # Ensure data directory exists
    csv_file.parent.mkdir(parents=True, exist_ok=True)
    
    # Reorder columns for consistency
    columns_order = ['id', 'title', 'rent', 'deposit', 'bhk', 'area', 'locality', 'furnishing', 'contact_type']
    existing_cols = [col for col in columns_order if col in df.columns]
    df = df[existing_cols]
    
    # Remove any sample data IDs before saving
    if 'id' in df.columns:
        df = df[~df['id'].astype(str).str.startswith('sample_')]
    
    # Try to save with retry logic for permission errors
    max_retries = 3
    retry_delay = 1
    
    for attempt in range(max_retries):
        try:
            # If file exists and might be locked, try to rename it first
            if csv_file.exists():
                try:
                    # Try to remove the file first (if it's not locked)
                    backup_file = csv_file.parent / f"{csv_file.stem}_backup_{int(time.time())}.csv"
                    if backup_file.exists():
                        backup_file.unlink()
                    csv_file.rename(backup_file)
                    print(f"📦 Backed up existing file to {backup_file.name}")
                except PermissionError:
                    # File is locked, try to save anyway
                    print(f"⚠️ File may be locked, attempting to save anyway (attempt {attempt + 1}/{max_retries})")
            
            # Save to CSV
            df.to_csv(csv_file, index=False)
            print(f"✅ Real scraped data saved to '{csv_file.absolute()}' (replaced sample data)")
            print(f"   Total records: {len(df)}")
            return
            
        except PermissionError as e:
            if attempt < max_retries - 1:
                print(f"⚠️ Permission error (attempt {attempt + 1}/{max_retries}): {e}")
                print(f"   Retrying in {retry_delay} seconds...")
                time.sleep(retry_delay)
                retry_delay *= 2
            else:
                # Last attempt failed
                error_msg = (
                    f"Failed to save CSV file after {max_retries} attempts. "
                    f"File may be open in another program (Excel, etc.). "
                    f"Please close the file and try again.\n"
                    f"Error: {str(e)}\n"
                    f"File path: {csv_file.absolute()}"
                )
                print(f"❌ {error_msg}")
                raise PermissionError(error_msg) from e
        except Exception as e:
            print(f"❌ Error saving CSV file: {e}")
            raise


def get_visualization_data(csv_file: Path) -> Dict[str, Any]:
    """Get aggregated data for visualizations (works with both sample and real data)"""
    try:
        properties = load_properties(csv_file)
        
        # Always ensure we have properties (sample data fallback)
        if not properties or len(properties) == 0:
            print("📊 No properties found, using sample data for visualizations")
            from app.sample_data import get_sample_properties
            sample_data = get_sample_properties()
            properties = []
            for prop_dict in sample_data:
                try:
                    from app.models import Property
                    prop = Property(**prop_dict)
                    properties.append(prop)
                except:
                    continue
        
        # Filter out sample data if we have real data
        real_properties = [p for p in properties if not p.id.startswith('sample_')]
        if real_properties:
            properties = real_properties
            print(f"📊 Using {len(properties)} real properties for visualizations")
        else:
            print(f"📊 Using {len(properties)} sample properties for visualizations")
    except Exception as e:
        print(f"❌ Error loading properties for visualizations: {e}")
        # Fallback to sample data
        from app.sample_data import get_sample_properties
        sample_data = get_sample_properties()
        properties = []
        for prop_dict in sample_data:
            try:
                from app.models import Property
                prop = Property(**prop_dict)
                properties.append(prop)
            except:
                continue
        print(f"📊 Using {len(properties)} sample properties for visualizations (fallback)")
    
    if not properties:
        return {
            "top_localities": [],
            "bhk_distribution": [],
            "furnishing_distribution": [],
            "summary_stats": {
                "total_properties": 0,
                "average_rent": 0,
                "median_rent": 0,
                "min_rent": 0,
                "max_rent": 0
            }
        }
    
    df = pd.DataFrame([p.dict() for p in properties])
    
    # Top 10 Localities by Average Rent
    locality_stats = df.groupby('locality')['rent'].agg(['mean', 'count'])
    locality_stats = locality_stats[locality_stats['count'] >= 3].nlargest(10, 'mean')
    top_localities = [
        {
            "locality": loc,
            "average_rent": float(avg),
            "count": int(cnt)
        }
        for loc, (avg, cnt) in locality_stats.iterrows()
    ]
    
    # BHK Distribution
    bhk_stats = df.groupby('bhk')['rent'].agg(['count', 'mean']).sort_index()
    bhk_distribution = [
        {
            "bhk": bhk,
            "count": int(cnt),
            "average_rent": float(avg)
        }
        for bhk, (cnt, avg) in bhk_stats.iterrows()
    ]
    
    # Furnishing Distribution
    furnishing_stats = df.groupby('furnishing').size()
    furnishing_distribution = [
        {
            "name": name,
            "value": int(count)
        }
        for name, count in furnishing_stats.items()
    ]
    
    # Summary Statistics
    rents = df['rent'].tolist()
    rents_sorted = sorted(rents)
    median_rent = rents_sorted[len(rents_sorted) // 2] if rents_sorted else 0
    
    summary_stats = {
        "total_properties": len(df),
        "average_rent": float(df['rent'].mean()),
        "median_rent": float(median_rent),
        "min_rent": float(df['rent'].min()),
        "max_rent": float(df['rent'].max()),
        "unique_localities": int(df['locality'].nunique())
    }
    
    return {
        "top_localities": top_localities,
        "bhk_distribution": bhk_distribution,
        "furnishing_distribution": furnishing_distribution,
        "summary_stats": summary_stats
    }

