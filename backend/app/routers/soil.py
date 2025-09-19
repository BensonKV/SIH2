from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import sys
import os

# Add the parent directory to the path to import services
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(__file__))))
from soil_service import SoilService

router = APIRouter(prefix="/soil", tags=["soil"])
soil_service = SoilService()

class LocationData(BaseModel):
    latitude: float
    longitude: float
    address: str = None

@router.post("/properties")
async def get_soil_properties(location: LocationData):
    """Get soil properties for given coordinates"""
    soil_data = await soil_service.get_soil_properties(location.latitude, location.longitude)
    
    if soil_data is None:
        raise HTTPException(status_code=503, detail="Soil service unavailable")
    
    return {"success": True, "data": soil_data}

@router.post("/profile")
async def get_soil_profile(location: LocationData):
    """Get detailed soil profile for given coordinates"""
    profile_data = await soil_service.get_soil_profile(location.latitude, location.longitude)
    
    if profile_data is None:
        raise HTTPException(status_code=503, detail="Soil service unavailable")
    
    return {"success": True, "data": profile_data}
