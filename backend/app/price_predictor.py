from pathlib import Path
import pandas as pd
from typing import List
from app.ml_model import RentalPricePredictor
from app.models import Property, MarketComparison

class PricePredictionService:
    def __init__(self):
        self.model = RentalPricePredictor()
        self._load_or_train_model()

    def _load_or_train_model(self):
        model_path = Path(__file__).parent.parent / "models"
        try:
            self.model.load_model(str(model_path))
            print("Loaded existing ML model")
        except:
            print("No existing model found, training new model...")
            self._train_new_model()

    def _train_new_model(self):
        # Try sample_properties.csv first, then fallback to pune_rental_properties.csv
        sample_data_path = Path(__file__).parent.parent / "data" / "sample_properties.csv"
        live_data_path = Path(__file__).parent.parent / "data" / "pune_rental_properties.csv"
        
        if sample_data_path.exists():
            data_path = sample_data_path
        elif live_data_path.exists():
            data_path = live_data_path
        else:
            raise FileNotFoundError(f"No training data found at {sample_data_path} or {live_data_path}")
        
        print(f"📊 Training model using data from {data_path}")
        df = pd.read_csv(data_path)
        score = self.model.train(df)
        print(f"✅ Trained new model (R² score: {score:.3f})")

    def predict_price(self, property_data: Property) -> float:
        # Convert Property model to DataFrame
        df = pd.DataFrame([property_data.dict()])
        return float(self.model.predict(df)[0])

    def analyze_price(self, property_data: Property, similar_properties: List[Property]) -> MarketComparison:
        # Convert similar properties to DataFrame
        similar_df = pd.DataFrame([p.dict() for p in similar_properties])
        
        if len(similar_df) < 2:
            return MarketComparison(
                average_rent=property_data.rent,
                median_rent=property_data.rent,
                deviation_percentage=0,
                percentile=50
            )

        # Calculate statistics
        avg_rent = similar_df['rent'].mean()
        median_rent = similar_df['rent'].median()
        deviation = ((property_data.rent - avg_rent) / avg_rent) * 100
        
        # Calculate percentile
        rents = list(similar_df['rent'])
        rents.append(property_data.rent)
        rents.sort()
        percentile = (rents.index(property_data.rent) / len(rents)) * 100

        return MarketComparison(
            average_rent=float(avg_rent),
            median_rent=float(median_rent),
            deviation_percentage=float(deviation),
            percentile=float(percentile)
        )