from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os

# Add the parent directory to the path to import services
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
from weather_service import WeatherService

router = APIRouter(prefix="/weather", tags=["weather"])
weather_service = WeatherService()

class LocationData(BaseModel):
    latitude: float
    longitude: float
    address: str = None

@router.post("/current")
async def get_current_weather(location: LocationData):
    """Get current weather data for given coordinates"""
    weather_data = await weather_service.get_current_weather(location.latitude, location.longitude)
    
    if weather_data is None:
        raise HTTPException(status_code=503, detail="Weather service unavailable")
    
    return {"success": True, "data": weather_data}

@router.post("/forecast")
async def get_weather_forecast(location: LocationData):
    """Get weather forecast for given coordinates"""
    forecast_data = await weather_service.get_weather_forecast(location.latitude, location.longitude)
    
    if forecast_data is None:
        raise HTTPException(status_code=503, detail="Weather service unavailable")
    
    return {"success": True, "data": forecast_data}
