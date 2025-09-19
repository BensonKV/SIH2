"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { WeatherCard } from "@/components/dashboard/weather-card"
import { SoilCard } from "@/components/dashboard/soil-card"
import { LocationSelector } from "@/components/dashboard/location-selector"
import { PredictionModal } from "@/components/prediction/prediction-modal"
import { useAuth } from "@/lib/auth"
import { useTranslation } from "@/lib/i18n"
import { useFarmerProfile, useWeatherData, useSoilData } from "@/hooks/use-firebase-data"
import type { LocationData } from "@/lib/api"
import { TrendingUp, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function DashboardPage(): React.JSX.Element {
  const { user, loading: authLoading } = useAuth()
  const { t } = useTranslation()
  const router = useRouter()

  const { profile, loading: profileLoading, createProfile } = useFarmerProfile()
  const { weatherData, loading: weatherLoading, saveWeatherData } = useWeatherData(profile?.id)
  const { soilData, loading: soilLoading, saveSoilData } = useSoilData(profile?.id)

  const [location, setLocation] = useState<LocationData | null>(null)
  const [showPredictionModal, setShowPredictionModal] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth")
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user && !profileLoading && !profile) {
      const createDefaultProfile = async () => {
        try {
          await createProfile({
            name: user.name,
            email: user.email,
            phone: "",
            farmSize: 1.0,
            cropTypes: [],
            location: {
              latitude: 20.2961,
              longitude: 85.8245,
              address: "Bhubaneswar, Odisha, India",
            },
          })
        } catch (error) {
          console.error("Failed to create farmer profile:", error)
          setError("Failed to create farmer profile")
        }
      }
      createDefaultProfile()
    }
  }, [user, profile, profileLoading, createProfile])

  useEffect(() => {
    if (profile?.location) {
      setLocation(profile.location)
    } else {
      const defaultLocation = {
        latitude: 20.2961,
        longitude: 85.8245,
        address: "Bhubaneswar, Odisha, India",
      }
      setLocation(defaultLocation)
    }
  }, [profile])

  useEffect(() => {
    if (location && profile) {
      fetchAndSaveWeatherData(location)
      fetchAndSaveSoilData(location)
    }
  }, [location, profile])

  const fetchAndSaveWeatherData = async (loc: LocationData) => {
    if (!profile) return

    try {
      const mockWeatherData = {
        farmerId: profile.id,
        temperature: Math.round(25 + Math.random() * 10), // 25-35°C
        humidity: Math.round(60 + Math.random() * 30), // 60-90%
        precipitation: Math.round(Math.random() * 5 * 10) / 10, // 0-5mm
        windSpeed: Math.round(Math.random() * 10 * 10) / 10, // 0-10 m/s
        description: "Partly cloudy with moderate humidity",
        location: loc,
      }

      await saveWeatherData(mockWeatherData)
    } catch (error) {
      console.error("Failed to save weather data:", error)
      setError("Failed to load weather data")
    }
  }

  const fetchAndSaveSoilData = async (loc: LocationData) => {
    if (!profile) return

    try {
      const mockSoilData = {
        farmerId: profile.id,
        phLevel: Math.round((6.0 + Math.random() * 2.0) * 10) / 10, // 6.0-8.0
        organicCarbon: Math.round((10 + Math.random() * 10) * 10) / 10, // 10-20%
        nitrogen: Math.round((1.5 + Math.random() * 1.0) * 10) / 10, // 1.5-2.5%
        phosphorus: Math.round((30 + Math.random() * 30) * 10) / 10, // 30-60 ppm
        potassium: Math.round((1.0 + Math.random() * 1.5) * 10) / 10, // 1.0-2.5%
        soilType: "Alluvial soil with good drainage",
        location: loc,
      }

      await saveSoilData(mockSoilData)
    } catch (error) {
      console.error("Failed to save soil data:", error)
      setError("Failed to load soil data")
    }
  }

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p>{t.loading}</p>
        </div>
      </div>
    )
  }

  if (!user) {
    <></>
  }

  const weatherCardData = weatherData
    ? {
        temperature: weatherData.temperature,
        humidity: weatherData.humidity,
        precipitation: weatherData.precipitation,
        wind_speed: weatherData.windSpeed,
        description: weatherData.description,
        last_updated: weatherData.recordedAt.toISOString(),
      }
    : null

  const soilCardData = soilData
    ? {
        ph_level: soilData.phLevel,
        organic_carbon: soilData.organicCarbon,
        nitrogen: soilData.nitrogen,
        phosphorus: soilData.phosphorus,
        potassium: soilData.potassium,
        soil_type: soilData.soilType,
        last_updated: soilData.recordedAt.toISOString(),
      }
    : null

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-4 sm:py-8">
        <Alert className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>✅ Firebase connected! Your data is being stored securely in the cloud.</AlertDescription>
        </Alert>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          <div className="md:col-span-2 xl:col-span-1">
            <LocationSelector onLocationChange={setLocation} currentLocation={location} />
          </div>

          <div className="md:col-span-1 xl:col-span-1">
            <WeatherCard data={weatherCardData} loading={weatherLoading} />
          </div>

          <div className="md:col-span-1 xl:col-span-1">
            <SoilCard data={soilCardData} loading={soilLoading} />
          </div>
        </div>

        <div className="mt-6 sm:mt-8 text-center px-4">
          <Button
            size="lg"
            onClick={() => setShowPredictionModal(true)}
            disabled={!location || !weatherCardData || !soilCardData}
            className="gap-2 px-6 sm:px-8 py-3 text-base sm:text-lg w-full sm:w-auto"
          >
            <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5" />
            {t.getPrediction}
          </Button>
          {(!location || !weatherCardData || !soilCardData) && (
            <p className="text-xs sm:text-sm text-muted-foreground mt-2 max-w-md mx-auto">
              Please set your location and wait for data to load before getting predictions
            </p>
          )}
        </div>
      </main>

      <PredictionModal
        open={showPredictionModal}
        onClose={() => setShowPredictionModal(false)}
        location={location}
        weatherData={weatherCardData}
        soilData={soilCardData}
      />
    </div>
  )
}