import numpy as np
import pandas as pd
from textblob import TextBlob
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from xgboost import XGBRegressor
import joblib
from pathlib import Path

class RentalPricePredictor:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoders = {}
        self.feature_cols = None
        self.categorical_cols = ['locality', 'furnishing', 'contact_type']
        self.numeric_cols = [
            'area_numeric',
            'bhk_numeric',
            'rent_per_sqft', 
            'deposit_ratio',
            'locality_freq'
        ]
        
    def preprocess_data(self, df):
        # Extract numeric area from strings like "1100 sqft"
        df['area_numeric'] = pd.to_numeric(df['area'].astype(str).str.extract('(\d+)')[0], errors='coerce')
        df['area_numeric'] = df['area_numeric'].fillna(df['area_numeric'].median())

        # Create derived features using available columns
        df['rent_per_sqft'] = df['rent'] / (df['area_numeric'] + 1)
        df['deposit_ratio'] = df['deposit'] / (df['rent'] + 1)
        
        # Handle locality frequency
        locality_counts = df['locality'].value_counts()
        df['locality_freq'] = df['locality'].map(locality_counts).fillna(0)
        
        # Handle BHK type - extract numeric part
        df['bhk_numeric'] = pd.to_numeric(df['bhk'].str.extract('(\d+)')[0], errors='coerce').fillna(1)
        
        # Set other ratios that aren't available in sample data
        df['maintenance_to_rent'] = 0
        df['brokerage_to_rent'] = 0
        df['desc_len'] = 0
        df['desc_sentiment'] = 0
        df['agreement_to_notice_ratio'] = 0
        df['extra_rooms_count'] = 0
        
        return df

    def encode_categoricals(self, df, training=False):
        for col in self.categorical_cols:
            if col in df.columns:
                if training:
                    self.label_encoders[col] = LabelEncoder()
                    df[f'{col}_enc'] = self.label_encoders[col].fit_transform(df[col].astype(str))
                else:
                    # Handle unseen categories
                    df[f'{col}_enc'] = df[col].astype(str).map(
                        lambda x: self.label_encoders[col].transform([x])[0] 
                        if x in self.label_encoders[col].classes_ 
                        else -1
                    )
        return df

    def scale_numerics(self, df, training=False):
        num_cols = [col for col in self.numeric_cols if col in df.columns]
        if training:
            df[num_cols] = self.scaler.fit_transform(df[num_cols])
        else:
            df[num_cols] = self.scaler.transform(df[num_cols])
        return df

    def prepare_features(self, df, training=False):
        df = self.preprocess_data(df)
        df = self.encode_categoricals(df, training)
        df = self.scale_numerics(df, training)
        
        # Prepare feature columns
        self.feature_cols = (
            [col for col in self.numeric_cols if col in df.columns] +
            [f'{col}_enc' for col in self.categorical_cols if col in df.columns]
        )
        
        return df[self.feature_cols]

    def train(self, df):
        print("Starting model training...")
        X = self.prepare_features(df.copy(), training=True)
        y = df['rent'].astype(float)
        
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        self.model = XGBRegressor(
            n_estimators=400,
            learning_rate=0.1,
            max_depth=6,
            subsample=0.9,
            random_state=42
        )
        
        self.model.fit(X_train, y_train)
        print("Model training completed!")
        
        # Save the model and preprocessing objects
        self.save_model()
        return self.model.score(X_test, y_test)

    def predict(self, df):
        X = self.prepare_features(df.copy(), training=False)
        return self.model.predict(X)

    def save_model(self, path='models'):
        Path(path).mkdir(exist_ok=True)
        joblib.dump(self.model, f'{path}/xgb_model.joblib')
        joblib.dump(self.scaler, f'{path}/scaler.joblib')
        joblib.dump(self.label_encoders, f'{path}/label_encoders.joblib')
        joblib.dump(self.feature_cols, f'{path}/feature_cols.joblib')

    def load_model(self, path='models'):
        self.model = joblib.load(f'{path}/xgb_model.joblib')
        self.scaler = joblib.load(f'{path}/scaler.joblib')
        self.label_encoders = joblib.load(f'{path}/label_encoders.joblib')
        self.feature_cols = joblib.load(f'{path}/feature_cols.joblib')