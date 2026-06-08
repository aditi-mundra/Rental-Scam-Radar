# 🛡️ Sentinel - Pune Rental Scam Radar

Sentinel is a production-ready, full-stack application designed to intercept, analyze, and flag fraudulent rental listings across Pune's digital real estate landscape. By combining an asynchronous web scraping engine, a machine learning price prediction model, and a heuristics-based anomaly detection pipeline, Sentinel provides a premium glassmorphic dashboard for identifying potential rental scams.

---

## 🏗️ System Architecture

```mermaid
graph TD
    subgraph Frontend [React + Vite Client]
        UI[Glassmorphic Dashboard]
        Router[React Router]
        Query[React Query + Axios]
    end

    subgraph Backend [FastAPI Server]
        API[API Endpoints]
        ScrapeManager[Scraper Manager]
        MLService[ML Price Predictor]
        ScamRules[Anomaly Detector]
        DataManager[CSV Data Manager]
    end

    subgraph External [Listing Sites]
        MB[MagicBricks]
        AC[99acres]
    end

    UI -->|API Requests| API
    API --> ScrapeManager
    API --> MLService
    API --> ScamRules
    
    ScrapeManager -->|HTTPX Scrapes| MB
    ScrapeManager -->|HTTPX Scrapes| AC
    
    ScrapeManager -->|Clean Data| DataManager
    DataManager -->|Read/Write| CSV[(pune_rental_properties.csv)]
    MLService -->|Load Model| ModelFiles[(Joblib Models)]
    ScamRules -->|Compare Statistics| CSV
```

---

## 🚀 Key Features

*   **🕵️‍♂️ Automated Multi-Site Scraping**: Fast, asynchronous scraping from major property sites (MagicBricks, 99acres) using `httpx` and `BeautifulSoup` wrapped in FastAPI Background Tasks.
*   **🔮 ML Price Predictor**: Automatically loads a pre-trained machine learning model (XGBoost/LightGBM) to forecast the fair market rental value for any property based on its BHK, size, locality, and furnishing.
*   **🚨 Forensic Scam Analysis**: Flags listings with a custom Scam Risk Score calculated through multiple heuristics:
    *   **Rent Deviation**: Listings priced significantly below market averages.
    *   **Deposit-to-Rent Ratio**: Unusually high or low security deposits.
    *   **Contact Type Anomalies**: High-risk publisher profiles (e.g., unverified agent vs. owner ratios).
    *   **Text Analysis**: Flagging scam keywords (e.g., "immediate transfer", "deposit first", "lock key").
*   **📊 Interactive Diagnostics**: Visualization charts showing rent distribution, BHK counts, locality stats, and market metrics.
*   **🎛️ Tactical Filters**: Search and sort the database by BHK, rent range, locality, furnishing status, and contact type.

---

## 📁 Repository Structure

```
├── backend/                  # Python FastAPI Backend
│   ├── app/                  # Main Application Logic
│   │   ├── main.py           # API endpoints & background tasks
│   │   ├── scraper.py        # Individual site scraping logic
│   │   ├── multi_scraper.py  # Asynchronous multi-site scraper coordinator
│   │   ├── scam_detection.py # Forensic heuristics and risk scoring
│   │   ├── price_predictor.py# ML inference for fair market prices
│   │   └── data_manager.py   # Local CSV storage and cache management
│   ├── models/               # Pre-trained ML weights (Joblib files)
│   ├── requirements.txt      # Python backend packages
│   └── .gitignore            # Backend ignore configurations
├── src/                      # TypeScript React Frontend
│   ├── components/           # Reusable UI parts & custom glassmorphic cards
│   ├── pages/                # Index (Home) and Global Database pages
│   ├── lib/                  # Axios API client wrapper
│   ├── utils/                # Caching, analytics, and validation helpers
│   └── index.css             # Tailwind and Sentinel theme styles
├── index.html                # Main entry HTML document
├── tailwind.config.ts        # Tailwind stylesheet config
└── package.json              # Frontend package registry
```

---

## 🔧 Installation & Setup

### 1. Backend Service Setup
The backend requires **Python 3.11+**.

```bash
# Navigate to backend directory
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On macOS/Linux:
source .venv/bin/activate
# On Windows (Command Prompt):
.venv\Scripts\activate
# On Windows (PowerShell):
.venv\Scripts\Activate.ps1

# Install Python dependencies
pip install -r requirements.txt

# Start the FastAPI reload server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

*   **API Root**: [http://127.0.0.1:8000](http://127.0.0.1:8000)
*   **API Docs (Swagger UI)**: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

---

### 2. Frontend client Setup
The frontend requires **Node.js 18+**.

```bash
# Navigate back to project root
cd ..

# Install packages
npm install

# Start the dev server
npm run dev
```

*   **Frontend Client**: [http://localhost:8080](http://localhost:8080)

---

## 🔒 Security & Git Compliance

To maintain a clean and production-ready repository, the following rules are enforced:
1.  **No Secrets**: Environment files (`.env`, `.env.local`) are excluded from tracking.
2.  **No Virtual Environments**: Local Python virtual environments (`.venv/`, `venv/`) are untracked and excluded in `.gitignore`.
3.  **No Large Datasets**: Scraped temporary CSV files in the backend data folder are ignored. Only seed sample data is loaded programmatically.
4.  **No Extraneous Build Artifacts**: The `dist/` and `node_modules/` folders are ignored.

---

## 🛠️ Technologies Used

### Backend Service
*   **FastAPI**: Asynchronous web API framework.
*   **HTTPX**: Asynchronous HTTP client for fast scraping.
*   **BeautifulSoup4**: HTML parsing and listing scanning.
*   **Pandas & NumPy**: High-performance data cleaning and statistics.
*   **Scikit-Learn, XGBoost, LightGBM**: Fair rent predictive model.

### Frontend Client
*   **React (TypeScript)**: Client-side UI framework.
*   **Vite**: Frontend toolchain and dev server.
*   **TailwindCSS**: Premium dark glassmorphism styling.
*   **Framer Motion**: Smooth entry and micro-interaction animations.
*   **Recharts**: Modern dashboard visualization.
*   **Shadcn UI & Lucide Icons**: UI elements.
