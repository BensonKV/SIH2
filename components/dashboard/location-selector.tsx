"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Loader2 } from "lucide-react"
import type { LocationData } from "@/lib/api"

interface LocationSelectorProps {
  onLocationChange: (location: LocationData) => void
  currentLocation: LocationData | null
}

export function LocationSelector({ onLocationChange, currentLocation }: LocationSelectorProps) {
  const [isGettingLocation, setIsGettingLocation] = useState(false)
  const [manualLocation, setManualLocation] = useState({
    latitude: currentLocation?.latitude?.toString() || "",
    longitude: currentLocation?.longitude?.toString() || "",
    address: currentLocation?.address || "",
  })

  const getCurrentLocation = () => {
    setIsGettingLocation(true)

    if (!navigator.geolocation) {
      alert("Geolocation is not supported by this browser.")
      setIsGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        // Try to get address from coordinates (reverse geocoding)
        let address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
        try {
          const response = await fetch(
            `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=demo`,
          )
          if (response.ok) {
            const data = await response.json()
            if (data.length > 0) {
              address = `${data[0].name}, ${data[0].country}`
            }
          }
        } catch (error) {
          console.log("Could not get address:", error)
        }

        const location: LocationData = {
          latitude,
          longitude,
          address,
        }

        onLocationChange(location)
        setManualLocation({
          latitude: latitude.toString(),
          longitude: longitude.toString(),
          address,
        })
        setIsGettingLocation(false)
      },
      (error) => {
        console.error("Error getting location:", error)
        alert("Unable to get your location. Please enter coordinates manually.")
        setIsGettingLocation(false)
      },
    )
  }

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const lat = Number.parseFloat(manualLocation.latitude)
    const lng = Number.parseFloat(manualLocation.longitude)

    if (isNaN(lat) || isNaN(lng)) {
      alert("Please enter valid coordinates")
      return
    }

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      alert("Please enter valid coordinates (lat: -90 to 90, lng: -180 to 180)")
      return
    }

    const location: LocationData = {
      latitude: lat,
      longitude: lng,
      address: manualLocation.address || `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
    }

    onLocationChange(location)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-primary" />
          Farm Location
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={getCurrentLocation} disabled={isGettingLocation} className="flex-1">
            {isGettingLocation ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Getting Location...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                Use Current Location
              </>
            )}
          </Button>
        </div>

        <div className="text-center text-sm text-muted-foreground">or enter manually</div>

        <form onSubmit={handleManualSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="any"
                value={manualLocation.latitude}
                onChange={(e) => setManualLocation((prev) => ({ ...prev, latitude: e.target.value }))}
                placeholder="e.g., 20.2961"
              />
            </div>
            <div>
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="any"
                value={manualLocation.longitude}
                onChange={(e) => setManualLocation((prev) => ({ ...prev, longitude: e.target.value }))}
                placeholder="e.g., 85.8245"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="address">Address (optional)</Label>
            <Input
              id="address"
              type="text"
              value={manualLocation.address}
              onChange={(e) => setManualLocation((prev) => ({ ...prev, address: e.target.value }))}
              placeholder="e.g., Bhubaneswar, Odisha"
            />
          </div>
          <Button type="submit" variant="outline" className="w-full bg-transparent">
            Update Location
          </Button>
        </form>

        {currentLocation && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <p className="text-sm font-medium">Current Location:</p>
            <p className="text-sm text-muted-foreground">
              {currentLocation.address ||
                `${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}