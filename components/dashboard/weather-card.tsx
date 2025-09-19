"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/lib/i18n"
import type { WeatherData } from "@/lib/api"
import { Cloud, Droplets, Thermometer, Wind } from "lucide-react"

interface WeatherCardProps {
  data: WeatherData | null
  loading?: boolean
}

export function WeatherCard({ data, loading }: WeatherCardProps) {
  const { t } = useTranslation()

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-primary" />
            {t.weatherData}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex justify-between items-center">
                <div className="h-4 bg-muted rounded animate-pulse w-24" />
                <div className="h-4 bg-muted rounded animate-pulse w-16" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cloud className="h-5 w-5 text-primary" />
            {t.weatherData}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No weather data available</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cloud className="h-5 w-5 text-primary" />
          {t.weatherData}
        </CardTitle>
        <Badge variant="secondary" className="w-fit">
          {data.description}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Thermometer className="h-4 w-4 text-chart-1" />
              <span className="text-sm font-medium">{t.temperature}</span>
            </div>
            <span className="text-lg font-bold text-chart-1">{data.temperature.toFixed(1)}°C</span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Droplets className="h-4 w-4 text-chart-2" />
              <span className="text-sm font-medium">{t.humidity}</span>
            </div>
            <span className="text-lg font-bold text-chart-2">{data.humidity}%</span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Cloud className="h-4 w-4 text-chart-3" />
              <span className="text-sm font-medium">{t.precipitation}</span>
            </div>
            <span className="text-lg font-bold text-chart-3">{data.precipitation.toFixed(1)}mm</span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Wind className="h-4 w-4 text-chart-4" />
              <span className="text-sm font-medium">{t.windSpeed}</span>
            </div>
            <span className="text-lg font-bold text-chart-4">{data.wind_speed.toFixed(1)}m/s</span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <p className="text-xs text-muted-foreground">Last updated: {new Date(data.last_updated).toLocaleString()}</p>
        </div>
      </CardContent>
    </Card>
  )
}
