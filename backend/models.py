from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class LocationData(BaseModel):
    latitude: float
    longitude: float
    address: Optional[str] = None

class WeatherData(BaseModel):
    temperature: float
    humidity: float
    precipitation: float
    wind_speed: float
    description: str
    last_updated: str

class SoilData(BaseModel):
    ph_level: float
    organic_carbon: float
    nitrogen: float
    phosphorus: float
    potassium: float
    soil_type: str
    last_updated: str

class FarmerProfile(BaseModel):
    id: Optional[str] = None
    name: str
    email: str
    phone: str
    farm_size: float
    crop_types: List[str]
    location: LocationData
    weather_data: Optional[WeatherData] = None
    soil_data: Optional[SoilData] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

class FarmerProfileCreate(BaseModel):
    name: str
    email: str
    phone: str
    farm_size: float
    crop_types: List[str]
    location: LocationData

class FarmerProfileUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    farm_size: Optional[float] = None
    crop_types: Optional[List[str]] = None
    location: Optional[LocationData] = None