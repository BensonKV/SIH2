# Pydantic models for farmer profile data
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional
from datetime import datetime

class LocationData(BaseModel):
    latitude: float = Field(..., ge=-90, le=90, description="Latitude coordinate")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude coordinate")
    address: Optional[str] = Field(None, description="Human-readable address")

class WeatherData(BaseModel):
    temperature: float = Field(..., description="Temperature in Celsius")
    humidity: float = Field(..., ge=0, le=100, description="Humidity percentage")
    precipitation: float = Field(..., ge=0, description="Precipitation in mm")
    wind_speed: float = Field(..., ge=0, description="Wind speed in m/s")
    description: str = Field(..., description="Weather description")
    last_updated: datetime = Field(default_factory=datetime.utcnow)

class SoilData(BaseModel):
    ph_level: float = Field(..., ge=0, le=14, description="Soil pH level")
    organic_carbon: float = Field(..., ge=0, description="Organic carbon content")
    nitrogen: float = Field(..., ge=0, description="Nitrogen content")
    phosphorus: float = Field(..., ge=0, description="Phosphorus content")
    potassium: float = Field(..., ge=0, description="Potassium content")
    soil_type: str = Field(..., description="Soil type classification")
    last_updated: datetime = Field(default_factory=datetime.utcnow)

class FarmerProfileBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=100, description="Farmer's full name")
    email: EmailStr = Field(..., description="Farmer's email address")
    phone: str = Field(..., min_length=10, max_length=20, description="Farmer's phone number")
    farm_size: float = Field(..., gt=0, description="Farm size in acres")
    crop_types: List[str] = Field(..., min_items=1, description="List of crop types grown")
    location: LocationData = Field(..., description="Farm location coordinates")

class FarmerProfileCreate(FarmerProfileBase):
    pass

class FarmerProfileUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[EmailStr] = None
    phone: Optional[str] = Field(None, min_length=10, max_length=20)
    farm_size: Optional[float] = Field(None, gt=0)
    crop_types: Optional[List[str]] = Field(None, min_items=1)
    location: Optional[LocationData] = None
    weather_data: Optional[WeatherData] = None
    soil_data: Optional[SoilData] = None

class FarmerProfile(FarmerProfileBase):
    id: str = Field(..., description="Unique farmer profile ID")
    weather_data: Optional[WeatherData] = None
    soil_data: Optional[SoilData] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class FarmerProfileResponse(BaseModel):
    success: bool
    message: str
    data: Optional[FarmerProfile] = None

class FarmerListResponse(BaseModel):
    success: bool
    message: str
    data: List[FarmerProfile] = []
    total: int = 0
