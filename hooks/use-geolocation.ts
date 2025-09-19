"use client"

// Custom hook for geolocation functionality
import { useState } from "react"
import type { LocationData } from "@/lib/types"

interface GeolocationState {
  location: LocationData | null
  loading: boolean
  error: string | null
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    location: null,
    loading: false,
    error: null,
  })

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setState((prev) => ({
        ...prev,
        error: "Geolocation is not supported by this browser",
      }))
      return
    }

    setState((prev) => ({ ...prev, loading: true, error: null }))

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords

        try {
          const response = await fetch("/api/geocode", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ latitude, longitude }),
          })

          let address = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`

          if (response.ok) {
            const data = await response.json()
            if (data.success && data.address) {
              address = data.address
            }
          }

          setState({
            location: { latitude, longitude, address },
            loading: false,
            error: null,
          })
        } catch (error) {
          // Fallback to coordinates if geocoding fails
          setState({
            location: { latitude, longitude, address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` },
            loading: false,
            error: null,
          })
        }
      },
      (error) => {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error.message,
        }))
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      },
    )
  }

  return {
    ...state,
    getCurrentLocation,
  }
}
