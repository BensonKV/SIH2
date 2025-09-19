import os
import requests
from typing import Dict, Any, Optional
import logging

logger = logging.getLogger(__name__)

class WeatherService:
    def __init__(self):
        self.api_key = os.getenv('6b7b08d1ac96feadd62bc85f090a81d6')
        self.base_url = "http://api.openweathermap.org/data/2.5"
        
        if not self.api_key:
            logger.warning("OpenWeatherMap API key not found in environment variables")
    
    async def get_current_weather(self, lat: float, lon: float) -> Optional[Dict[str, Any]]:
        """Get current weather data for given coordinates"""
        if not self.api_key:
            return None
            
        try:
            url = f"{self.base_url}/weather"
            params = {
                'lat': lat,
                'lon': lon,
                'appid': self.api_key,
                'units': 'metric'
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            return {
                'temperature': data['main']['temp'],
                'humidity': data['main']['humidity'],
                'pressure': data['main']['pressure'],
                'description': data['weather'][0]['description'],
                'wind_speed': data['wind']['speed'],
                'visibility': data.get('visibility', 0) / 1000,  # Convert to km
                'location': data['name']
            }
            
        except requests.RequestException as e:
            logger.error(f"Error fetching current weather: {e}")
            return None
        except KeyError as e:
            logger.error(f"Error parsing weather data: {e}")
            return None
    
    async def get_weather_forecast(self, lat: float, lon: float) -> Optional[Dict[str, Any]]:
        """Get 5-day weather forecast for given coordinates"""
        if not self.api_key:
            return None
            
        try:
            url = f"{self.base_url}/forecast"
            params = {
                'lat': lat,
                'lon': lon,
                'appid': self.api_key,
                'units': 'metric'
            }
            
            response = requests.get(url, params=params, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            
            # Process forecast data
            forecast_list = []
            for item in data['list'][:5]:  # Get next 5 forecasts
                forecast_list.append({
                    'date': item['dt_txt'],
                    'temperature': item['main']['temp'],
                    'humidity': item['main']['humidity'],
                    'description': item['weather'][0]['description'],
                    'wind_speed': item['wind']['speed']
                })
            
            return {
                'location': data['city']['name'],
                'forecast': forecast_list
            }
            
        except requests.RequestException as e:
            logger.error(f"Error fetching weather forecast: {e}")
            return None
        except KeyError as e:
            logger.error(f"Error parsing forecast data: {e}")
            return None