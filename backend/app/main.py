from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional, List
import os
import asyncio
import pandas as pd
from pathlib import Path

from app.scraper import scrape_magicbricks, preprocess_data
from app.multi_scraper import scrape_multiple_sites, MultiSiteScraper
from app.scam_detection import calculate_scam_risk
from app.data_manager import load_properties, save_properties, get_visualization_data
from app.models import Property, PropertySearch, ScamAnalysisResponse
from app.price_predictor import PricePredictionService

# Initialize ML service
price_predictor = PricePredictionService()

app = FastAPI(
    title="Pune Rental Scam Radar API",
    description="Backend API for rental property analysis and scam detection",
    version="1.0.0"
)

# CORS middleware - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure data directory exists
# CSV file is saved to: backend/data/pune_rental_properties.csv
DATA_DIR = Path(__file__).parent.parent / "data"
DATA_DIR.mkdir(exist_ok=True)
CSV_FILE = DATA_DIR / "pune_rental_properties.csv"

print(f"📁 Data directory: {DATA_DIR.absolute()}")
print(f"📄 CSV file path: {CSV_FILE.absolute()}")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Pune Rental Scam Radar API",
        "version": "1.0.0",
        "endpoints": {
            "/properties": "Get all properties",
            "/search": "Search properties with filters",
            "/check_scam": "Check scam risk for a property",
            "/predict_price": "Predict fair rental price",
            "/analyze_property": "Full property analysis",
            "/visualizations": "Get visualization data",
            "/scrape": "Trigger web scraping"
        }
    }


@app.get("/properties", response_model=List[Property])
async def get_properties(source: Optional[str] = Query(default=None, description="Data source: 'sample' or 'live'")):
    """Get all properties from the dataset
    
    Args:
        source: 'sample' to load from sample_properties.csv, 'live' to load from pune_rental_properties.csv, 
                None to auto-detect (prefers live if available, falls back to sample)
    """
    try:
        properties = load_properties(CSV_FILE, source=source)
        
        # Check what we're returning
        sample_count = sum(1 for p in properties if p.source == 'sample' or p.id.startswith('sample_'))
        live_count = len(properties) - sample_count
        
        if source == "sample":
            print(f"📋 Returning {len(properties)} sample properties (requested)")
        elif source == "live":
            print(f"✅ Returning {len(properties)} live properties (requested)")
        else:
            if live_count > 0:
                print(f"✅ Returning {live_count} live + {sample_count} sample properties (auto-detect)")
            else:
                print(f"📋 Returning {len(properties)} sample properties (auto-detect, no live data)")
        
        # Always return at least sample data
        if not properties or len(properties) == 0:
            print("⚠️ No properties loaded, loading sample data as fallback...")
            properties = load_properties(CSV_FILE, source="sample")
            print(f"✅ Loaded {len(properties)} sample properties as fallback")
        
        return properties
    except Exception as e:
        import traceback
        print(f"❌ Error loading properties: {e}")
        print(traceback.format_exc())
        # Return sample data as fallback if there's an error
        try:
            properties = load_properties(CSV_FILE, source="sample")
            print(f"⚠️ Returning {len(properties)} sample properties as fallback due to error")
            return properties
        except Exception as fallback_error:
            print(f"❌ Critical error: Could not load sample data: {fallback_error}")
            raise HTTPException(status_code=500, detail=f"Error loading properties: {str(e)}")


@app.post("/search")
async def search_properties(search: PropertySearch):
    """Search properties with filters using batch processing"""
    try:
        # Load properties with preference for dataset.csv
        all_properties = load_properties(CSV_FILE)
        
        # Ensure we have properties
        if not all_properties or len(all_properties) == 0:
            raise HTTPException(status_code=404, detail="No properties found in database")
            
        print(f"📊 Processing {len(all_properties)} properties for search")
            
        # Use list comprehension for faster filtering
        filtered = []
        
        # Process in batches to avoid timeout
        BATCH_SIZE = 1000
        for i in range(0, len(all_properties), BATCH_SIZE):
            batch = all_properties[i:i + BATCH_SIZE]
            
            # Filter this batch
            batch_filtered = [
                prop for prop in batch
                if (
                    (not search.bhk_types or prop.bhk in search.bhk_types) and
                    (not search.rent_min or prop.rent >= search.rent_min) and
                    (not search.rent_max or prop.rent <= search.rent_max) and
                    (not search.deposit_min or prop.deposit >= search.deposit_min) and
                    (not search.deposit_max or prop.deposit <= search.deposit_max) and
                    (not search.localities or prop.locality in search.localities) and
                    (not search.furnishing or prop.furnishing in search.furnishing) and
                    (not search.contact_type or prop.contact_type in search.contact_type) and
                    (not search.query or 
                     search.query.lower() in prop.title.lower() or
                     search.query.lower() in prop.locality.lower() or
                     search.query.lower() in prop.id.lower())
                )
            ]
            filtered.extend(batch_filtered)
            
            # Process partial results every batch to prevent timeout
            await asyncio.sleep(0)

        # Sorting
        if search.sort_by:
            if search.sort_by == "rent-asc":
                filtered.sort(key=lambda x: x.rent)
            elif search.sort_by == "rent-desc":
                filtered.sort(key=lambda x: x.rent, reverse=True)
            elif search.sort_by == "locality":
                filtered.sort(key=lambda x: x.locality)
            elif search.sort_by == "bhk":
                filtered.sort(key=lambda x: x.bhk)
            elif search.sort_by == "deposit-asc":
                filtered.sort(key=lambda x: x.deposit)
            elif search.sort_by == "deposit-desc":
                filtered.sort(key=lambda x: x.deposit, reverse=True)

        # Pagination
        page = getattr(search, 'page', 1) or 1
        page_size = getattr(search, 'page_size', 12) or 12
        total = len(filtered)
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paginated_results = filtered[start_idx:end_idx]

        # Calculate aggregations
        aggregations = {}
        if filtered:
            rents = [p.rent for p in filtered]
            import statistics
            aggregations['avgRent'] = statistics.mean(rents)
            aggregations['medianRent'] = statistics.median(rents)
            
            # Counts by BHK
            bhk_counts = {}
            for p in filtered:
                bhk_counts[p.bhk] = bhk_counts.get(p.bhk, 0) + 1
            aggregations['countsByBhk'] = bhk_counts
            
            # Top localities
            locality_counts = {}
            for p in filtered:
                locality_counts[p.locality] = locality_counts.get(p.locality, 0) + 1
            top_localities = sorted(locality_counts.items(), key=lambda x: x[1], reverse=True)[:5]
            aggregations['topLocalities'] = [{'locality': loc, 'count': cnt} for loc, cnt in top_localities]

        return {
            "results": paginated_results,
            "total": total,
            "page": page,
            "page_size": page_size,
            "aggregations": aggregations
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error searching properties: {str(e)}")


@app.post("/predict_price")
async def predict_price(property: Property):
    """Predict fair rental price for a property"""
    try:
        predicted_price = price_predictor.predict_price(property)
        return {"predicted_price": predicted_price}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error predicting price: {str(e)}")

@app.post("/analyze_property")
async def analyze_property(property: Property):
    """Comprehensive property analysis including price prediction and scam detection"""
    try:
        # Get similar properties for comparison
        all_properties = load_properties(CSV_FILE)
        similar_properties = [p for p in all_properties 
                            if p.locality == property.locality 
                            and p.bhk == property.bhk]

        # Get price prediction
        predicted_price = price_predictor.predict_price(property)
        
        # Get market comparison
        market_comparison = price_predictor.analyze_price(property, similar_properties)
        
        # Get scam analysis
        scam_analysis = calculate_scam_risk(property, all_properties)

        return {
            "predicted_price": predicted_price,
            "market_comparison": market_comparison,
            "scam_analysis": scam_analysis
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing property: {str(e)}")

@app.post("/check_scam", response_model=ScamAnalysisResponse)
async def check_scam(property: Property):
    """Check scam risk for a property using enhanced algorithm"""
    try:
        # Load all properties (both sample and live) for comparison
        all_properties = load_properties(CSV_FILE, source=None)
        analysis = calculate_scam_risk(property, all_properties)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error analyzing property: {str(e)}")


@app.post("/merge_data")
async def merge_data():
    """Merge sample and live data for demo mode"""
    try:
        sample_properties = load_properties(CSV_FILE, source="sample")
        live_properties = load_properties(CSV_FILE, source="live")
        
        # Combine both datasets
        merged = sample_properties + live_properties
        
        # Remove duplicates based on id
        seen_ids = set()
        unique_properties = []
        for prop in merged:
            if prop.id not in seen_ids:
                seen_ids.add(prop.id)
                unique_properties.append(prop)
        
        return {
            "message": f"Merged {len(sample_properties)} sample + {len(live_properties)} live properties",
            "total": len(unique_properties),
            "sample_count": len(sample_properties),
            "live_count": len(live_properties),
            "properties": unique_properties
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error merging data: {str(e)}")


@app.get("/visualizations")
async def get_visualizations():
    """Get aggregated data for visualizations"""
    try:
        data = get_visualization_data(CSV_FILE)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting visualization data: {str(e)}")


@app.get("/localities")
async def get_localities():
    """Get unique sorted list of localities for autocomplete"""
    try:
        # Load all properties (sample + live)
        all_properties = load_properties(CSV_FILE, source=None)
        
        # Extract unique localities
        localities = set()
        for prop in all_properties:
            if prop.locality and prop.locality.strip():
                localities.add(prop.locality.strip())
        
        # Sort alphabetically
        sorted_localities = sorted(list(localities))
        
        return {
            "localities": sorted_localities,
            "count": len(sorted_localities)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting localities: {str(e)}")


@app.get("/test-scraper")
async def test_scraper():
    """Test if scraper dependencies are working"""
    try:
        import httpx
        from bs4 import BeautifulSoup
        
        # Test basic navigation
        with httpx.Client(timeout=10.0) as client:
            resp = client.get("https://www.google.com")
            
        return {
            "status": "success",
            "message": "Scraper dependencies are working",
            "client": f"httpx version {httpx.__version__}",
            "navigation_test": f"Successfully navigated to Google (status: {resp.status_code})"
        }
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        return {
            "status": "error",
            "message": str(e),
            "error_details": error_details[-500:],
            "suggestions": [
                "Install httpx: pip install httpx",
                "Check internet connection"
            ]
        }


from fastapi import BackgroundTasks

def run_scraping_job(city: str, max_pages: int, site_list: list, force: bool):
    """Background task to run scraping and save data"""
    try:
        from app.multi_scraper import scrape_multiple_sites
        print(f"🔄 [Background Task] Starting multi-site scraping: {', '.join(site_list)}...")
        
        properties = scrape_multiple_sites(
            city=city,
            max_pages=max_pages,
            sites=site_list,
            parallel=False  # Sequential to avoid rate limiting
        )
        
        if properties and len(properties) > 0:
            import pandas as pd
            from app.scraper import preprocess_data
            from app.data_manager import save_properties
            
            df = pd.DataFrame(properties)
            required_cols = ['title', 'rent', 'deposit', 'bhk', 'area', 'locality', 'furnishing', 'contact_type', 'source']
            for col in required_cols:
                if col not in df.columns:
                    df[col] = 'Not Specified' if col != 'source' else 'unknown'
            
            df = preprocess_data(df)
            df['id'] = [f"{row.get('source', 'prop')}_{i+1}" for i, row in df.iterrows()]
            
            try:
                save_properties(df, CSV_FILE)
                print(f"✅ [Background Task] Saved {len(df)} properties to {CSV_FILE.absolute()}")
            except Exception as e:
                print(f"⚠️ [Background Task] Could not save CSV file: {e}")
        else:
            print("⚠️ [Background Task] No properties scraped. Sites may be blocking automated access.")
    except Exception as e:
        import traceback
        print(f"❌ [Background Task] Error during scraping: {str(e)}\n{traceback.format_exc()}")

@app.post("/scrape")
async def trigger_scrape(
    background_tasks: BackgroundTasks,
    city: str = Query(default="pune", description="City name for scraping"),
    max_pages: int = Query(default=2, description="Maximum number of pages to scrape per site"),
    force: bool = Query(default=False, description="Force scraping even if CSV exists"),
    sites: str = Query(default="magicbricks,99acres", description="Comma-separated list of sites to scrape: magicbricks, 99acres, housing, nobroker, commonfloor")
):
    """
    Trigger multi-site web scraping to refresh dataset asynchronously.
    Returns 202 Accepted immediately.
    """
    try:
        # Parse sites list
        site_list = [s.strip().lower() for s in sites.split(",") if s.strip()]
        valid_sites = ["magicbricks", "99acres", "housing", "nobroker", "commonfloor"]
        site_list = [s for s in site_list if s in valid_sites]
        
        if not site_list:
            site_list = ["magicbricks", "99acres"]  # Default to 2 reliable sites
            
        # Add to background tasks
        background_tasks.add_task(run_scraping_job, city=city, max_pages=max_pages, site_list=site_list, force=force)
        
        return JSONResponse(
            status_code=202,
            content={
                "message": f"Scraping job for {', '.join(site_list)} has been queued and is processing in the background.",
                "status": "processing",
                "city": city
            }
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to queue scraping task: {str(e)}")



if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)

