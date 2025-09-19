"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { SoilGauge } from "./soil-gauge"
import { Beaker, Leaf, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react"
import type { SoilData } from "@/lib/types"

interface EnhancedSoilDisplayProps {
  soilData?: SoilData
  onRefresh?: () => void
  loading?: boolean
}

export function EnhancedSoilDisplay({ soilData, onRefresh, loading }: EnhancedSoilDisplayProps) {
  // Mock soil data for demonstration
  const mockSoilData: SoilData = {
    phLevel: 6.8,
    organicCarbon: 2.1,
    nitrogen: 45,
    phosphorus: 12,
    potassium: 180,
    soilType: "Loamy Clay",
    lastUpdated: new Date(),
  }

  const data = soilData || mockSoilData

  const getSoilHealthStatus = () => {
    const phOptimal = data.phLevel >= 6.0 && data.phLevel <= 7.5
    const nOptimal = data.nitrogen >= 40 && data.nitrogen <= 60
    const pOptimal = data.phosphorus >= 10 && data.phosphorus <= 25
    const kOptimal = data.potassium >= 150 && data.potassium <= 250

    const optimalCount = [phOptimal, nOptimal, pOptimal, kOptimal].filter(Boolean).length

    if (optimalCount >= 3) return { status: "Excellent", color: "bg-green-100 text-green-700", icon: CheckCircle }
    if (optimalCount >= 2) return { status: "Good", color: "bg-yellow-100 text-yellow-700", icon: Leaf }
    return { status: "Needs Attention", color: "bg-red-100 text-red-700", icon: AlertTriangle }
  }

  const healthStatus = getSoilHealthStatus()
  const StatusIcon = healthStatus.icon

  const getRecommendations = () => {
    const recommendations = []

    if (data.phLevel < 6.0) recommendations.push("Consider lime application to increase pH")
    if (data.phLevel > 7.5) recommendations.push("Consider sulfur application to decrease pH")
    if (data.nitrogen < 40) recommendations.push("Apply nitrogen-rich fertilizer")
    if (data.phosphorus < 10) recommendations.push("Increase phosphorus with bone meal or rock phosphate")
    if (data.potassium < 150) recommendations.push("Apply potassium fertilizer or compost")
    if (data.organicCarbon < 2.0) recommendations.push("Add organic matter to improve soil structure")

    return recommendations
  }

  const recommendations = getRecommendations()

  return (
    <div className="space-y-6">
      {/* Soil Health Overview */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Beaker className="h-5 w-5" />
            Soil Analysis
          </CardTitle>
          <div className="flex items-center gap-3">
            <Badge className={healthStatus.color}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {healthStatus.status}
            </Badge>
            {onRefresh && (
              <Button variant="outline" size="sm" onClick={onRefresh} disabled={loading}>
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Soil Type</span>
                <span className="text-sm font-semibold text-gray-900">{data.soilType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-600">Last Updated</span>
                <span className="text-sm text-gray-500">{data.lastUpdated.toLocaleDateString()}</span>
              </div>
            </div>
            <div className="space-y-4">
              <SoilGauge
                label="pH Level"
                value={data.phLevel}
                unit=""
                min={4}
                max={9}
                optimal={{ min: 6.0, max: 7.5 }}
              />
              <SoilGauge
                label="Organic Carbon"
                value={data.organicCarbon}
                unit="%"
                min={0}
                max={5}
                optimal={{ min: 2.0, max: 4.0 }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Nutrient Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Nutrient Content (NPK)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full" />
                Nitrogen (N)
              </h4>
              <SoilGauge
                label="Available N"
                value={data.nitrogen}
                unit="kg/ha"
                min={0}
                max={100}
                optimal={{ min: 40, max: 60 }}
                color="blue"
              />
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full" />
                Phosphorus (P)
              </h4>
              <SoilGauge
                label="Available P"
                value={data.phosphorus}
                unit="kg/ha"
                min={0}
                max={50}
                optimal={{ min: 10, max: 25 }}
                color="orange"
              />
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-gray-900 flex items-center gap-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full" />
                Potassium (K)
              </h4>
              <SoilGauge
                label="Available K"
                value={data.potassium}
                unit="kg/ha"
                min={0}
                max={400}
                optimal={{ min: 150, max: 250 }}
                color="purple"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-green-600" />
              Soil Improvement Recommendations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.map((recommendation, index) => (
                <li key={index} className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-cyan-600 rounded-full mt-2 flex-shrink-0" />
                  <span className="text-sm text-gray-700">{recommendation}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  )
}