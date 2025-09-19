import requests
from typing import Dict, Any, Optional, List
import logging

logger = logging.getLogger(__name__)

class SoilService:
    def __init__(self):
        self.base_url = "https://rest.isric.org/soilgrids/v2.0"
    
    async def get_soil_properties(self, lat: float, lon: float) -> Optional[Dict[str, Any]]:
        """Get soil properties for given coordinates"""
        try:
            # Get soil properties
            properties_url = f"{self.base_url}/properties/query"
            params = {
                'lon': lon,
                'lat': lat,
                'property': ['phh2o', 'nitrogen', 'soc', 'sand', 'clay', 'silt'],
                'depth': ['0-5cm', '5-15cm'],
                'value': 'mean'
            }
            
            response = requests.get(properties_url, params=params, timeout=15)
            response.raise_for_status()
            
            data = response.json()
            
            # Extract and process soil data
            properties = data.get('properties', {})
            
            result = {
                'ph': self._extract_property_value(properties, 'phh2o'),
                'nitrogen': self._extract_property_value(properties, 'nitrogen'),
                'organic_carbon': self._extract_property_value(properties, 'soc'),
                'sand_content': self._extract_property_value(properties, 'sand'),
                'clay_content': self._extract_property_value(properties, 'clay'),
                'silt_content': self._extract_property_value(properties, 'silt'),
                'coordinates': {'lat': lat, 'lon': lon}
            }
            
            return result
            
        except requests.RequestException as e:
            logger.error(f"Error fetching soil properties: {e}")
            return None
        except KeyError as e:
            logger.error(f"Error parsing soil data: {e}")
            return None
    
    async def get_soil_profile(self, lat: float, lon: float) -> Optional[Dict[str, Any]]:
        """Get detailed soil profile for given coordinates"""
        try:
            # Get soil classification
            classification_url = f"{self.base_url}/classification/query"
            params = {
                'lon': lon,
                'lat': lat,
                'number_classes': 1
            }
            
            response = requests.get(classification_url, params=params, timeout=15)
            response.raise_for_status()
            
            data = response.json()
            
            # Extract classification data
            wrb_class = "Unknown"
            if 'wrb_class_name' in data:
                wrb_class = data['wrb_class_name']
            
            # Get additional properties for profile
            properties = await self.get_soil_properties(lat, lon)
            
            if not properties:
                return None
            
            result = {
                'soil_type': wrb_class,
                'depth_layers': [
                    {
                        'depth': '0-5cm',
                        'ph': properties['ph'],
                        'organic_matter': properties['organic_carbon'],
                        'texture': self._determine_texture(
                            properties['sand_content'],
                            properties['clay_content'],
                            properties['silt_content']
                        )
                    },
                    {
                        'depth': '5-15cm',
                        'ph': properties['ph'],
                        'organic_matter': properties['organic_carbon'] * 0.9,  # Typically decreases with depth
                        'texture': self._determine_texture(
                            properties['sand_content'],
                            properties['clay_content'],
                            properties['silt_content']
                        )
                    }
                ],
                'coordinates': {'lat': lat, 'lon': lon}
            }
            
            return result
            
        except requests.RequestException as e:
            logger.error(f"Error fetching soil profile: {e}")
            return None
    
    def _extract_property_value(self, properties: Dict, property_name: str) -> float:
        """Extract property value from SoilGrids response"""
        try:
            if property_name in properties:
                layers = properties[property_name]['layers']
                if layers:
                    # Get the first layer (0-5cm)
                    return layers[0]['range']['mean'] / 10.0  # Convert from SoilGrids units
            return 0.0
        except (KeyError, IndexError, TypeError):
            return 0.0
    
    def _determine_texture(self, sand: float, clay: float, silt: float) -> str:
        """Determine soil texture based on sand, clay, silt percentages"""
        if clay >= 40:
            return "Clay"
        elif clay >= 27 and sand <= 45:
            return "Clay Loam"
        elif clay >= 20 and sand >= 45:
            return "Sandy Clay Loam"
        elif clay >= 7 and sand >= 52:
            return "Sandy Loam"
        elif clay < 7 and sand >= 85:
            return "Sand"
        elif silt >= 80:
            return "Silt"
        elif silt >= 50:
            return "Silt Loam"
        else:
            return "Loam"
