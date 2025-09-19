// API utilities for backend communication
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface WeatherData {
  temperature: number
  humidity: number
  precipitation: number
  wind_speed: number
  description: string
  last_updated: string
}

export interface SoilData {
  ph_level: number
  organic_carbon: number
  nitrogen: number
  phosphorus: number
  potassium: number
  soil_type: string
  last_updated: string
}

export interface LocationData {
  latitude: number
  longitude: number
  address?: string
}

export interface FarmerProfile {
  id: string
  name: string
  email: string
  phone: string
  farm_size: number
  crop_types: string[]
  location: LocationData
  weather_data?: WeatherData
  soil_data?: SoilData
  created_at: string
  updated_at: string
}

export class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    try {
      const response = await fetch(url, {
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorText}`)
      }

      const data = await response.json()
      return data
    } catch (error) {
      if (error instanceof TypeError && error.message.includes("Failed to fetch")) {
        throw new Error(
          "Backend server is not accessible. Please ensure your FastAPI server is running and NEXT_PUBLIC_API_URL is configured correctly.",
        )
      }
      throw error
    }
  }

  // Weather API calls
  async getCurrentWeather(location: LocationData): Promise<{ success: boolean; data: WeatherData }> {
    return this.request("/weather/current", {
      method: "POST",
      body: JSON.stringify(location),
    })
  }

  async getWeatherForecast(location: LocationData, days = 5): Promise<{ success: boolean; data: any }> {
    return this.request(`/weather/forecast?days=${days}`, {
      method: "POST",
      body: JSON.stringify(location),
    })
  }

  // Soil API calls
  async getSoilProperties(location: LocationData): Promise<{ success: boolean; data: SoilData }> {
    return this.request("/soil/properties", {
      method: "POST",
      body: JSON.stringify(location),
    })
  }

  async getSoilProfile(location: LocationData): Promise<{ success: boolean; data: any }> {
    return this.request("/soil/profile", {
      method: "POST",
      body: JSON.stringify(location),
    })
  }

  // Farmer profile API calls
  async createFarmerProfile(
    data: Omit<FarmerProfile, "id" | "created_at" | "updated_at">,
  ): Promise<{ success: boolean; data: FarmerProfile }> {
    return this.request("/farmers/", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async getFarmerProfile(id: string): Promise<{ success: boolean; data: FarmerProfile }> {
    return this.request(`/farmers/${id}`)
  }

  async updateFarmerProfile(
    id: string,
    data: Partial<FarmerProfile>,
  ): Promise<{ success: boolean; data: FarmerProfile }> {
    return this.request(`/farmers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    })
  }

  async testConnection(): Promise<{ success: boolean; message: string }> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch(`${this.baseUrl}/health`, {
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
        },
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        return { success: true, message: "Connected successfully" }
      } else {
        return { success: false, message: `Server responded with ${response.status}` }
      }
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === "AbortError") {
          return { success: false, message: "Connection timeout - server not responding" }
        }
        if (error.message.includes("Failed to fetch")) {
          return { success: false, message: "Cannot reach backend server" }
        }
        return { success: false, message: error.message }
      }
      return { success: false, message: "Unknown connection error" }
    }
  }
}

export const apiClient = new ApiClient()