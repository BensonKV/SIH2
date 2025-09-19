# Weather service for OpenWeatherMap API integration
import httpx
from typing import Optional, Dict, Any
from datetime import datetime

from ..models.farmer import WeatherData, LocationData
from ..core.config import settings

class WeatherService:
    def __init__(self):
        self.api_key = settings.OPENWEATHER_API_KEY
        self.base_url = "https://api.openweathermap.org/data/2.5"
        
    async def get_current_weather(self, location: LocationData) -> Optional[WeatherData]:
        """Get current weather data for a given location"""
        if not self.api_key:
            raise Exception("OpenWeatherMap API key not configured")
        
        try:
            async with httpx.AsyncClient() as client:
                # Get current weather data
                response = await client.get(
                    f"{self.base_url}/weather",
                    params={
                        "lat": location.latitude,
                        "lon": location.longitude,
                        "appid": self.api_key,
                        "units": "metric"  # Use Celsius
                    }
                )
                
                if response.status_code != 200:
                    raise Exception(f"Weather API error: {response.status_code} - {response.text}")
                
                data = response.json()
                
                # Extract weather information
                weather_data = WeatherData(
                    temperature=data["main"]["temp"],
                    humidity=data["main"]["humidity"],
                    precipitation=data.get("rain", {}).get("1h", 0) + data.get("snow", {}).get("1h", 0),
                    wind_speed=data["wind"]["speed"],
                    description=data["weather"][0]["description"].title(),
                    last_updated=datetime.utcnow()
                )
                
                return weather_data
                
        except httpx.RequestError as e:
            raise Exception(f"Network error while fetching weather data: {str(e)}")
        except KeyError as e:
            raise Exception(f"Unexpected weather API response format: {str(e)}")
        except Exception as e:
            raise Exception(f"Error fetching weather data: {str(e)}")
    
    async def get_weather_forecast(self, location: LocationData, days: int = 5) -> Optional[Dict[str, Any]]:
        """Get weather forecast for a given location"""
        if not self.api_key:
            raise Exception("OpenWeatherMap API key not configured")
        
        try:
            async with httpx.AsyncClient() as client:
                # Get 5-day forecast
                response = await client.get(
                    f"{self.base_url}/forecast",
                    params={
                        "lat": location.latitude,
                        "lon": location.longitude,
                        "appid": self.api_key,
                        "units": "metric",
                        "cnt": days * 8  # 8 forecasts per day (every 3 hours)
                    }
                )
                
                if response.status_code != 200:
                    raise Exception(f"Weather forecast API error: {response.status_code} - {response.text}")
                
                data = response.json()
                
                # Process forecast data
                forecast_data = {
                    "location": {
                        "city": data["city"]["name"],
                        "country": data["city"]["country"],
                        "coordinates": {
                            "latitude": data["city"]["coord"]["lat"],
                            "longitude": data["city"]["coord"]["lon"]
                        }
                    },
                    "forecasts": []
                }
                
                for item in data["list"]:
                    forecast_item = {
                        "datetime": datetime.fromtimestamp(item["dt"]),
                        "temperature": item["main"]["temp"],
                        "humidity": item["main"]["humidity"],
                        "precipitation": item.get("rain", {}).get("3h", 0) + item.get("snow", {}).get("3h", 0),
                        "wind_speed": item["wind"]["speed"],
                        "description": item["weather"][0]["description"].title()
                    }
                    forecast_data["forecasts"].append(forecast_item)
                
                return forecast_data
                
        except httpx.RequestError as e:
            raise Exception(f"Network error while fetching weather forecast: {str(e)}")
        except KeyError as e:
            raise Exception(f"Unexpected weather forecast API response format: {str(e)}")
        except Exception as e:
            raise Exception(f"Error fetching weather forecast: {str(e)}")

# Singleton instance
weather_service = WeatherService()
