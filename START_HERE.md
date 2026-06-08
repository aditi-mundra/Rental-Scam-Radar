# How to Start the Application

## Prerequisites

1. **Python 3.11+** installed (check with `python --version`)
2. **Node.js 18+** installed (check with `node --version`)
3. **Chrome or Firefox** browser installed (for web scraping)

## Starting the Backend

### Step 1: Navigate to Backend Directory
```powershell
cd backend
```

### Step 2: Activate Virtual Environment
```powershell
.\.venv\Scripts\Activate.ps1
```

If you get a permission error, run this first:
```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
```

### Step 3: Install Dependencies (First time only)
```powershell
pip install -r requirements.txt
```

### Step 4: Start the Backend Server
```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

**Backend will be running at:** `http://127.0.0.1:8000`
- API Docs: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/`

## Starting the Frontend

### Step 1: Open a NEW Terminal Window
Keep the backend running in the first terminal, open a new one.

### Step 2: Navigate to Project Root
```powershell
cd "C:\Users\conta.LAPTOP-IR41J1UC\Desktop\pune rental scam radar frontend"
```

### Step 3: Install Dependencies (First time only)
```powershell
npm install
```

### Step 4: Start the Frontend Development Server
```powershell
npm run dev
```

**Frontend will be running at:** `http://localhost:5173` (or similar port shown in terminal)

## Quick Start (Both Servers)

### Terminal 1 - Backend:
```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

### Terminal 2 - Frontend:
```powershell
cd "C:\Users\conta.LAPTOP-IR41J1UC\Desktop\pune rental scam radar frontend"
npm run dev
```

## Verify Everything is Working

1. **Backend**: Visit `http://127.0.0.1:8000/docs` - Should show FastAPI documentation
2. **Frontend**: Visit `http://localhost:5173` - Should show the Rental Scam Radar app
3. **Sample Data**: The app should automatically show sample properties if CSV doesn't exist

## Troubleshooting

### Backend Issues:
- **"uvicorn not found"**: Make sure virtual environment is activated
- **"Permission denied"**: Close any programs that might have the CSV file open
- **"Port 8000 already in use"**: Stop any other application using port 8000

### Frontend Issues:
- **"npm not found"**: Install Node.js from nodejs.org
- **"Port 5173 already in use"**: Vite will automatically use the next available port
- **"Cannot connect to backend"**: Make sure backend is running on port 8000

## Stopping the Servers

- **Backend**: Press `Ctrl+C` in the backend terminal
- **Frontend**: Press `Ctrl+C` in the frontend terminal

## Data Location

- **CSV File**: `backend/data/pune_rental_properties.csv`
- If CSV exists, the app will use it instead of scraping (unless you force scrape)

