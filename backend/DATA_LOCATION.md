# Data File Location

## CSV File Location

The scraped property data is saved to:
```
backend/data/pune_rental_properties.csv
```

Full path example:
- Windows: `C:\Users\YourName\Desktop\pune rental scam radar frontend\backend\data\pune_rental_properties.csv`
- Linux/Mac: `/path/to/project/backend/data/pune_rental_properties.csv`

## How It Works

1. **Before scraping**: The app shows sample data (no CSV file exists)
2. **After successful scraping**: Real scraped data is saved to `backend/data/pune_rental_properties.csv`
3. **Sample data replacement**: When scraping succeeds, all sample data is replaced with real scraped data

## Checking the File

You can check if the CSV file exists by looking in:
```
backend/data/pune_rental_properties.csv
```

If the file doesn't exist, the app will automatically show sample data.

