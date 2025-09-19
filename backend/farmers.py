from fastapi import APIRouter, HTTPException
from typing import Dict
import uuid
from datetime import datetime

from .models import FarmerProfile, FarmerProfileCreate, FarmerProfileUpdate

router = APIRouter(prefix="/farmers", tags=["farmers"])

# Simple in-memory storage (replace with database in production)
farmers_db: Dict[str, FarmerProfile] = {}

@router.post("/", response_model=dict)
async def create_farmer_profile(farmer_data: FarmerProfileCreate):
    """Create a new farmer profile"""
    try:
        farmer_id = str(uuid.uuid4())
        current_time = datetime.now().isoformat()
        
        farmer_profile = FarmerProfile(
            id=farmer_id,
            name=farmer_data.name,
            email=farmer_data.email,
            phone=farmer_data.phone,
            farm_size=farmer_data.farm_size,
            crop_types=farmer_data.crop_types,
            location=farmer_data.location,
            created_at=current_time,
            updated_at=current_time
        )
        
        farmers_db[farmer_id] = farmer_profile
        
        return {
            "success": True,
            "data": farmer_profile.dict()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating farmer profile: {str(e)}")

@router.get("/{farmer_id}", response_model=dict)
async def get_farmer_profile(farmer_id: str):
    """Get farmer profile by ID"""
    if farmer_id not in farmers_db:
        raise HTTPException(status_code=404, detail="Farmer profile not found")
    
    return {
        "success": True,
        "data": farmers_db[farmer_id].dict()
    }

@router.put("/{farmer_id}", response_model=dict)
async def update_farmer_profile(farmer_id: str, update_data: FarmerProfileUpdate):
    """Update farmer profile"""
    if farmer_id not in farmers_db:
        raise HTTPException(status_code=404, detail="Farmer profile not found")
    
    try:
        farmer = farmers_db[farmer_id]
        update_dict = update_data.dict(exclude_unset=True)
        
        for field, value in update_dict.items():
            setattr(farmer, field, value)
        
        farmer.updated_at = datetime.now().isoformat()
        farmers_db[farmer_id] = farmer
        
        return {
            "success": True,
            "data": farmer.dict()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating farmer profile: {str(e)}")