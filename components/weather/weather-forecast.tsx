"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Cloud, Sun, CloudRain, Wind } from "lucide-react"

interface ForecastDay {
  date: string
  high: number
  low: number
  condition: "sunny" | "cloudy" | "rainy"
  description: string
  humidity: number
  windSpeed: number
}

interface WeatherForecastProps {
  forecast?: ForecastDay[]
}

export function WeatherForecast({ forecast }: WeatherForecastProps) {
  // Mock forecast data for demonstration
  const mockForecast: ForecastDay[] = [
    {
      date: "Today",
      high: 26,
      low: 18,
      condition: "sunny",
      description: "Sunny",
      humidity: 60,
      windSpeed: 8,
    },
    {
      date: "Tomorrow",
      high: 24,
      low: 16,
      condition: "cloudy",
      description: "Partly Cloudy",
      humidity: 70,
      windSpeed: 12,
    },
    {
      date: "Wed",
      high: 22,
      low: 14,
      condition: "rainy",
      description: "Light Rain",
      humidity: 85,
      windSpeed: 15,
    },
    {
      date: "Thu",
      high: 25,
      low: 17,
      condition: "cloudy",
      description: "Overcast",
      humidity: 75,
      windSpeed: 10,
    },
    {
      date: "Fri",
      high: 27,
      low: 19,
      condition: "sunny",
      description: "Clear Sky",
      humidity: 55,
      windSpeed: 6,
    },
  ]

  const getWeatherIcon = (condition: string) => {
    switch (condition) {
      case "sunny":
        return <Sun className="h-8 w-8 text-yellow-500" />
      case "rainy":
        return <CloudRain className="h-8 w-8 text-blue-500" />
      default:
        return <Cloud className="h-8 w-8 text-gray-500" />
    }
  }

  const forecastData = forecast || mockForecast

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wind className="h-5 w-5" />
          5-Day Weather Forecast
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          {forecastData.map((day, index) => (
            <div key={index} className="text-center p-4 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors">
              <p className="text-sm font-medium text-gray-900 mb-2">{day.date}</p>
              <div className="flex justify-center mb-2">{getWeatherIcon(day.condition)}</div>
              <p className="text-xs text-gray-600 mb-2">{day.description}</p>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-gray-900">
                  {day.high}° / {day.low}°
                </p>
                <p className="text-xs text-gray-500">{day.humidity}% humidity</p>
                <p className="text-xs text-gray-500">{day.windSpeed} km/h wind</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}