from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel

router = APIRouter(prefix="/farmers", tags=["farmers"])

# Simple in-memory storage for demo
farmers_db = {}

class FarmerProfile(BaseModel):
    id: Optional[str] = None
    name: str
    email: str
    phone: str
    location: str
    farm_size: float
    crops: List[str]

@router.post("/", response_model=FarmerProfile)
async def create_farmer(farmer: FarmerProfile):
    """Create a new farmer profile"""
    farmer_id = str(len(farmers_db) + 1)
    farmer.id = farmer_id
    farmers_db[farmer_id] = farmer.dict()
    return farmer

@router.get("/{farmer_id}", response_model=FarmerProfile)
async def get_farmer(farmer_id: str):
    """Get farmer profile by ID"""
    if farmer_id not in farmers_db:
        raise HTTPException(status_code=404, detail="Farmer not found")
    return farmers_db[farmer_id]

@router.get("/", response_model=List[FarmerProfile])
async def list_farmers():
    """List all farmer profiles"""
    return list(farmers_db.values())

@router.put("/{farmer_id}", response_model=FarmerProfile)
async def update_farmer(farmer_id: str, farmer: FarmerProfile):
    """Update farmer profile"""
    if farmer_id not in farmers_db:
        raise HTTPException(status_code=404, detail="Farmer not found")
    farmer.id = farmer_id
    farmers_db[farmer_id] = farmer.dict()
    return farmer

@router.delete("/{farmer_id}")
async def delete_farmer(farmer_id: str):
    """Delete farmer profile"""
    if farmer_id not in farmers_db:
        raise HTTPException(status_code=404, detail="Farmer not found")
    del farmers_db[farmer_id]
    return {"message": "Farmer deleted successfully"}
