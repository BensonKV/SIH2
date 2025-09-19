"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useTranslation } from "@/lib/i18n"
import type { SoilData } from "@/lib/api"
import { Mountain } from "lucide-react"

interface SoilCardProps {
  data: SoilData | null
  loading?: boolean
}

export function SoilCard({ data, loading }: SoilCardProps) {
  const { t } = useTranslation()

  if (loading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mountain className="h-5 w-5 text-primary" />
            {t.soilData}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between">
                  <div className="h-4 bg-muted rounded animate-pulse w-24" />
                  <div className="h-4 bg-muted rounded animate-pulse w-16" />
                </div>
                <div className="h-2 bg-muted rounded animate-pulse" />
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
            <Mountain className="h-5 w-5 text-primary" />
            {t.soilData}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-8">No soil data available</p>
        </CardContent>
      </Card>
    )
  }

  const getPhColor = (ph: number) => {
    if (ph < 6) return "text-destructive"
    if (ph > 8) return "text-destructive"
    return "text-primary"
  }

  const getNutrientLevel = (value: number, max: number) => {
    return Math.min((value / max) * 100, 100)
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mountain className="h-5 w-5 text-primary" />
          {t.soilData}
        </CardTitle>
        <Badge variant="outline" className="w-fit">
          {data.soil_type}
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.phLevel}</span>
              <span className={`text-lg font-bold ${getPhColor(data.ph_level)}`}>{data.ph_level.toFixed(1)}</span>
            </div>
            <Progress value={((data.ph_level - 4) / 6) * 100} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.organicCarbon}</span>
              <span className="text-lg font-bold text-chart-1">{data.organic_carbon.toFixed(1)}g/kg</span>
            </div>
            <Progress value={getNutrientLevel(data.organic_carbon, 50)} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.nitrogen}</span>
              <span className="text-lg font-bold text-chart-2">{data.nitrogen.toFixed(1)}g/kg</span>
            </div>
            <Progress value={getNutrientLevel(data.nitrogen, 10)} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.phosphorus}</span>
              <span className="text-lg font-bold text-chart-3">{data.phosphorus.toFixed(1)}mg/kg</span>
            </div>
            <Progress value={getNutrientLevel(data.phosphorus, 100)} className="h-2" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">{t.potassium}</span>
              <span className="text-lg font-bold text-chart-4">{data.potassium.toFixed(1)}cmol/kg</span>
            </div>
            <Progress value={getNutrientLevel(data.potassium, 5)} className="h-2" />
          </div>
        </div>

        <div className="mt-4 pt-4 border-t">
          <p className="text-xs text-muted-foreground">Last updated: {new Date(data.last_updated).toLocaleString()}</p>
        </div>
      </CardContent>
    </Card>
  )
}