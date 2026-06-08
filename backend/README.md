# Pune Rental Scam Radar - Backend

FastAPI backend service for web scraping, data analysis, and scam detection.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Ensure Chrome and ChromeDriver are installed:
   - Download ChromeDriver from https://chromedriver.chromium.org/
   - Make sure it's in your PATH or in the same directory as your Python script

## Running the Server

```bash
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Or using Python:
```bash
python -m app.main
```

The API will be available at `http://127.0.0.1:8000`

## API Endpoints

- `GET /` - API information
- `GET /properties` - Get all properties
- `POST /search` - Search properties with filters
- `POST /check_scam` - Check scam risk for a property
- `GET /visualizations` - Get visualization data
- `POST /scrape` - Trigger web scraping

## Data Storage

Scraped data is saved to `data/pune_rental_properties.csv`

## API Documentation

Visit `http://127.0.0.1:8000/docs` for interactive API documentation.

