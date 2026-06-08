from pydantic import BaseModel, Field, field_validator
from typing import Optional, List, Dict, Any
from datetime import datetime


class Property(BaseModel):
    id: str
    title: str = ""  # Empty string for generated IDs
    rent: float
    deposit: float
    
    @field_validator('rent')
    @classmethod
    def validate_rent(cls, v):
        if v < 2000:
            raise ValueError("Rent too low to be realistic (<2000)")
        if v > 1000000:
            raise ValueError("Rent too high to be realistic (>1M)")
        return v

    bhk: str
    area: str
    locality: str
    furnishing: str
    contact_type: str = "Owner"  # Default to Owner
    source: Optional[str] = "live"  # "sample" or "live"
    precomputed_scam_score: Optional[int] = None  # Precomputed score from CSV
    
    # Enhanced features from dataset.csv
    bedroom: Optional[int] = None
    bathrooms: Optional[int] = None
    floor_number: Optional[int] = None
    floor_type: Optional[str] = None
    gate_community: Optional[str] = None
    parking: Optional[int] = 0
    available_for: Optional[str] = None
    maintenance_amt: Optional[float] = 0
    brok_amt: Optional[float] = 0
    deposit_amt: Optional[float] = None
    mnt_amt: Optional[float] = 0
    propertyage: Optional[str] = None
    powerbackup: Optional[int] = 0

    class Config:
        from_attributes = True


class PropertySearch(BaseModel):
    query: Optional[str] = None
    bhk_types: Optional[List[str]] = Field(default_factory=list)
    rent_min: Optional[float] = None
    rent_max: Optional[float] = None
    deposit_min: Optional[float] = None
    deposit_max: Optional[float] = None
    localities: Optional[List[str]] = Field(default_factory=list)
    furnishing: Optional[List[str]] = Field(default_factory=list)
    contact_type: Optional[List[str]] = Field(default_factory=list)
    sort_by: Optional[str] = None
    page: Optional[int] = 1
    page_size: Optional[int] = 12


class MarketComparison(BaseModel):
    average_rent: float
    median_rent: float
    deviation_percentage: float
    percentile: float


class ScamAnalysisResponse(BaseModel):
    risk_score: int
    risk_level: str  # Low, Medium, High, Severe
    red_flags: List[str]
    market_comparison: MarketComparison
    recommendation: str
    confidence: Optional[float] = None  # 0-1 confidence score
    percentile: Optional[float] = None  # Rent percentile within locality

