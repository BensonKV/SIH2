"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/lib/i18n"
import type { LocationData, WeatherData, SoilData } from "@/lib/api"
import { TrendingUp, Loader2, CheckCircle, AlertCircle } from "lucide-react"

interface PredictionModalProps {
  open: boolean
  onClose: () => void
  location: LocationData | null
  weatherData: WeatherData | null
  soilData: SoilData | null
}

interface PredictionResult {
  crop: string
  predicted_yield: number
  confidence: number
  recommendations: string[]
  risk_factors: string[]
}

const cropOptions = [
  { value: "rice", label: "Rice", labelOd: "ଚାଉଳ", labelHi: "चावल" },
  { value: "wheat", label: "Wheat", labelOd: "ଗହମ", labelHi: "गेहूं" },
  { value: "maize", label: "Maize", labelOd: "ମକା", labelHi: "मक्का" },
  { value: "sugarcane", label: "Sugarcane", labelOd: "ଆଖୁ", labelHi: "गन्ना" },
  { value: "cotton", label: "Cotton", labelOd: "କପା", labelHi: "कपास" },
  { value: "soybean", label: "Soybean", labelOd: "ସୋୟାବିନ", labelHi: "सोयाबीन" },
  { value: "groundnut", label: "Groundnut", labelOd: "ମୁଗଫଳି", labelHi: "मूंगफली" },
  { value: "tomato", label: "Tomato", labelOd: "ଟମାଟୋ", labelHi: "टमाटर" },
  { value: "potato", label: "Potato", labelOd: "ଆଳୁ", labelHi: "आलू" },
  { value: "onion", label: "Onion", labelOd: "ପିଆଜ", labelHi: "प्याज" },
]

export function PredictionModal({ open, onClose, location, weatherData, soilData }: PredictionModalProps) {
  const { t, language } = useTranslation()
  const [formData, setFormData] = useState({
    crop: "",
    farmSize: "",
    plantingDate: "",
    irrigationType: "",
    fertilizers: "",
    notes: "",
  })
  const [loading, setLoading] = useState(false)
  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const getCropLabel = (crop: any) => {
    if (language === "od") return crop.labelOd
    if (language === "hi") return crop.labelHi
    return crop.label
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Mock prediction API call - replace with actual backend call
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Mock prediction result
      const mockPrediction: PredictionResult = {
        crop: formData.crop,
        predicted_yield: Math.random() * 50 + 20, // 20-70 tons/hectare
        confidence: Math.random() * 30 + 70, // 70-100% confidence
        recommendations: [
          "Apply nitrogen fertilizer at 120 kg/ha",
          "Maintain soil moisture at 70-80%",
          "Monitor for pest activity during flowering stage",
          "Consider organic mulching to retain moisture",
        ],
        risk_factors: [
          "High humidity may increase fungal disease risk",
          "Low phosphorus levels detected in soil",
          "Weather forecast shows potential drought conditions",
        ],
      }

      setPrediction(mockPrediction)
    } catch (err) {
      setError("Failed to get prediction. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setFormData({
      crop: "",
      farmSize: "",
      plantingDate: "",
      irrigationType: "",
      fertilizers: "",
      notes: "",
    })
    setPrediction(null)
    setError(null)
  }

  const handleClose = () => {
    handleReset()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-6xl max-h-[95vh] overflow-y-auto w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            {t.cropPrediction}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
          {/* Form Section */}
          <div className="space-y-4 sm:space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Prediction Parameters</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="crop" className="text-sm">
                      {t.selectCrop} *
                    </Label>
                    <Select value={formData.crop} onValueChange={(value) => setFormData({ ...formData, crop: value })}>
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Choose a crop..." />
                      </SelectTrigger>
                      <SelectContent>
                        {cropOptions.map((crop) => (
                          <SelectItem key={crop.value} value={crop.value}>
                            {getCropLabel(crop)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="farmSize" className="text-sm">
                      {t.farmSize} *
                    </Label>
                    <Input
                      id="farmSize"
                      type="number"
                      step="0.1"
                      value={formData.farmSize}
                      onChange={(e) => setFormData({ ...formData, farmSize: e.target.value })}
                      placeholder="e.g., 2.5"
                      className="h-10"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="plantingDate" className="text-sm">
                      Planting Date
                    </Label>
                    <Input
                      id="plantingDate"
                      type="date"
                      value={formData.plantingDate}
                      onChange={(e) => setFormData({ ...formData, plantingDate: e.target.value })}
                      className="h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="irrigationType" className="text-sm">
                      Irrigation Type
                    </Label>
                    <Select
                      value={formData.irrigationType}
                      onValueChange={(value) => setFormData({ ...formData, irrigationType: value })}
                    >
                      <SelectTrigger className="h-10">
                        <SelectValue placeholder="Select irrigation method..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="drip">Drip Irrigation</SelectItem>
                        <SelectItem value="sprinkler">Sprinkler</SelectItem>
                        <SelectItem value="flood">Flood Irrigation</SelectItem>
                        <SelectItem value="rainfed">Rain-fed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fertilizers" className="text-sm">
                      Fertilizers Used
                    </Label>
                    <Input
                      id="fertilizers"
                      value={formData.fertilizers}
                      onChange={(e) => setFormData({ ...formData, fertilizers: e.target.value })}
                      placeholder="e.g., NPK 10:26:26, Urea"
                      className="h-10"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes" className="text-sm">
                      Additional Notes
                    </Label>
                    <Textarea
                      id="notes"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="Any additional information about your farming practices..."
                      rows={3}
                      className="resize-none"
                    />
                  </div>

                  {error && (
                    <div className="flex items-center gap-2 text-destructive text-sm">
                      <AlertCircle className="h-4 w-4" />
                      {error}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-4">
                    <Button type="submit" disabled={loading || !formData.crop || !formData.farmSize} className="flex-1">
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Analyzing...
                        </>
                      ) : (
                        <>
                          <TrendingUp className="h-4 w-4 mr-2" />
                          {t.submit}
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleReset}
                      className="bg-transparent sm:flex-none"
                    >
                      Reset
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div className="space-y-4 sm:space-y-6">
            {/* Current Conditions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base sm:text-lg">Current Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 sm:space-y-3">
                {location && (
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                    <span className="text-sm font-medium">Location:</span>
                    <span className="text-sm text-muted-foreground break-all">
                      {location.address || `${location.latitude.toFixed(2)}, ${location.longitude.toFixed(2)}`}
                    </span>
                  </div>
                )}
                {weatherData && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Temperature:</span>
                      <span className="text-sm text-muted-foreground">{weatherData.temperature.toFixed(1)}°C</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Humidity:</span>
                      <span className="text-sm text-muted-foreground">{weatherData.humidity}%</span>
                    </div>
                  </>
                )}
                {soilData && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Soil pH:</span>
                      <span className="text-sm text-muted-foreground">{soilData.ph_level.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Soil Type:</span>
                      <span className="text-sm text-muted-foreground">{soilData.soil_type}</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Prediction Results */}
            {prediction && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                    <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    Prediction Results
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-3 sm:p-4 bg-primary/5 rounded-lg">
                    <div className="text-xl sm:text-2xl font-bold text-primary">
                      {prediction.predicted_yield.toFixed(1)} tons/hectare
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">Predicted Yield</div>
                    <Badge variant="secondary" className="mt-2">
                      {prediction.confidence.toFixed(0)}% Confidence
                    </Badge>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-sm mb-2 text-primary">Recommendations:</h4>
                      <ul className="space-y-1">
                        {prediction.recommendations.map((rec, index) => (
                          <li key={index} className="text-xs sm:text-sm text-muted-foreground flex items-start gap-2">
                            <CheckCircle className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                            <span className="break-words">{rec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium text-sm mb-2 text-destructive">Risk Factors:</h4>
                      <ul className="space-y-1">
                        {prediction.risk_factors.map((risk, index) => (
                          <li key={index} className="text-xs sm:text-sm text-muted-foreground flex items-start gap-2">
                            <AlertCircle className="h-3 w-3 text-destructive mt-0.5 flex-shrink-0" />
                            <span className="break-words">{risk}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={handleClose} className="bg-transparent w-full sm:w-auto">
            {t.close}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}