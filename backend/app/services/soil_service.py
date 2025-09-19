# Soil service for SoilGrids API integration
import httpx
from typing import Optional, Dict, Any
from datetime import datetime

from ..models.farmer import SoilData, LocationData
from ..core.config import settings

class SoilService:
    def __init__(self):
        self.base_url = "https://rest.isric.org/soilgrids/v2.0"
        
    async def get_soil_data(self, location: LocationData) -> Optional[SoilData]:
        """Get soil data for a given location from SoilGrids API"""
        try:
            async with httpx.AsyncClient() as client:
                # Get soil properties at the specified location
                response = await client.get(
                    f"{self.base_url}/properties/query",
                    params={
                        "lon": location.longitude,
                        "lat": location.latitude,
                        "property": "phh2o,soc,nitrogen,phosav,potass",  # pH, organic carbon, nitrogen, phosphorus, potassium
                        "depth": "0-5cm",  # Top soil layer
                        "value": "mean"  # Get mean values
                    }
                )
                
                if response.status_code != 200:
                    raise Exception(f"SoilGrids API error: {response.status_code} - {response.text}")
                
                data = response.json()
                
                # Extract soil properties
                properties = data.get("properties", {})
                
                # Get soil type from classification endpoint
                soil_type = await self._get_soil_classification(location)
                
                # Convert units and extract values
                ph_level = self._extract_soil_value(properties.get("phh2o", {})) / 10  # Convert from pH*10 to pH
                organic_carbon = self._extract_soil_value(properties.get("soc", {})) / 10  # Convert from g/kg*10 to g/kg
                nitrogen = self._extract_soil_value(properties.get("nitrogen", {})) / 100  # Convert from cg/kg to g/kg
                phosphorus = self._extract_soil_value(properties.get("phosav", {}))  # mg/kg
                potassium = self._extract_soil_value(properties.get("potass", {})) / 10  # Convert from cmol/kg*10 to cmol/kg
                
                soil_data = SoilData(
                    ph_level=max(0, min(14, ph_level)),  # Ensure pH is within valid range
                    organic_carbon=max(0, organic_carbon),
                    nitrogen=max(0, nitrogen),
                    phosphorus=max(0, phosphorus),
                    potassium=max(0, potassium),
                    soil_type=soil_type,
                    last_updated=datetime.utcnow()
                )
                
                return soil_data
                
        except httpx.RequestError as e:
            raise Exception(f"Network error while fetching soil data: {str(e)}")
        except KeyError as e:
            raise Exception(f"Unexpected soil API response format: {str(e)}")
        except Exception as e:
            raise Exception(f"Error fetching soil data: {str(e)}")
    
    def _extract_soil_value(self, property_data: Dict[str, Any]) -> float:
        """Extract soil property value from SoilGrids response"""
        try:
            layers = property_data.get("layers", [])
            if layers and len(layers) > 0:
                depths = layers[0].get("depths", [])
                if depths and len(depths) > 0:
                    values = depths[0].get("values", {})
                    return float(values.get("mean", 0))
            return 0.0
        except (KeyError, ValueError, TypeError):
            return 0.0
    
    async def _get_soil_classification(self, location: LocationData) -> str:
        """Get soil classification/type for a given location"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/classification/query",
                    params={
                        "lon": location.longitude,
                        "lat": location.latitude,
                        "number_classes": 1
                    }
                )
                
                if response.status_code == 200:
                    data = response.json()
                    classifications = data.get("classifications", [])
                    if classifications:
                        # Get the most probable soil class
                        most_probable = classifications[0].get("most_probable_class", {})
                        return most_probable.get("name", "Unknown")
                
                return "Unknown"
                
        except Exception:
            return "Unknown"
    
    async def get_soil_profile(self, location: LocationData) -> Optional[Dict[str, Any]]:
        """Get detailed soil profile with multiple depth layers"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.get(
                    f"{self.base_url}/properties/query",
                    params={
                        "lon": location.longitude,
                        "lat": location.latitude,
                        "property": "phh2o,soc,nitrogen,phosav,potass,clay,sand,silt",
                        "depth": "0-5cm,5-15cm,15-30cm,30-60cm",  # Multiple depth layers
                        "value": "mean,uncertainty"
                    }
                )
                
                if response.status_code != 200:
                    return None
                
                data = response.json()
                
                # Process soil profile data
                profile_data = {
                    "location": {
                        "latitude": location.latitude,
                        "longitude": location.longitude,
                        "address": location.address
                    },
                    "soil_layers": [],
                    "classification": await self._get_soil_classification(location),
                    "last_updated": datetime.utcnow().isoformat()
                }
                
                properties = data.get("properties", {})
                
                # Process each depth layer
                depth_ranges = ["0-5cm", "5-15cm", "15-30cm", "30-60cm"]
                
                for i, depth_range in enumerate(depth_ranges):
                    layer_data = {
                        "depth": depth_range,
                        "properties": {}
                    }
                    
                    for prop_name, prop_data in properties.items():
                        layers = prop_data.get("layers", [])
                        if layers and len(layers) > 0:
                            depths = layers[0].get("depths", [])
                            if depths and len(depths) > i:
                                values = depths[i].get("values", {})
                                layer_data["properties"][prop_name] = {
                                    "mean": values.get("mean", 0),
                                    "uncertainty": values.get("uncertainty", 0)
                                }
                    
                    profile_data["soil_layers"].append(layer_data)
                
                return profile_data
                
        except Exception as e:
            raise Exception(f"Error fetching soil profile: {str(e)}")

# Singleton instance
soil_service = SoilService()
