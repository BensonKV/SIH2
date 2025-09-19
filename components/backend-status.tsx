"use client"

import { useState, useEffect } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, CheckCircle, RefreshCw, Server } from "lucide-react"
import { apiClient } from "@/lib/api"

export function BackendStatus() {
  const [status, setStatus] = useState<"checking" | "connected" | "disconnected">("checking")
  const [error, setError] = useState<string | null>(null)
  const [isRetrying, setIsRetrying] = useState(false)

  const checkConnection = async () => {
    try {
      setStatus("checking")
      setError(null)
      const result = await apiClient.testConnection()
      if (result.success) {
        setStatus("connected")
      } else {
        setStatus("disconnected")
        setError(result.message)
      }
    } catch (error) {
      setStatus("disconnected")
      setError((error as Error).message)
    }
  }

  const retryConnection = async () => {
    setIsRetrying(true)
    await checkConnection()
    setIsRetrying(false)
  }

  useEffect(() => {
    checkConnection()
  }, [])

  if (status === "connected") {
    return (
      <Alert className="border-green-200 bg-green-50">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertTitle className="text-green-800">Backend Connected</AlertTitle>
        <AlertDescription className="text-green-700">
          Successfully connected to the crop prediction API.
        </AlertDescription>
      </Alert>
    )
  }

  if (status === "checking") {
    return (
      <Alert>
        <RefreshCw className="h-4 w-4 animate-spin" />
        <AlertTitle>Checking Backend Connection</AlertTitle>
        <AlertDescription>Testing connection to the API server...</AlertDescription>
      </Alert>
    )
  }

  return (
    <Card className="border-red-200 bg-red-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-red-800">
          <Server className="h-5 w-5" />
          Backend Server Not Available
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Connection Failed</AlertTitle>
          <AlertDescription>{error || "Cannot connect to the backend API server."}</AlertDescription>
        </Alert>

        <div className="space-y-3 text-sm">
          <div>
            <h4 className="font-semibold text-red-800 mb-2">To fix this issue:</h4>
            <ol className="list-decimal list-inside space-y-1 text-red-700">
              <li>
                Start your FastAPI backend server:
                <code className="block mt-1 p-2 bg-red-100 rounded text-xs">
                  cd your-backend-directory
                  <br />
                  chmod +x start_server.sh
                  <br />
                  ./start_server.sh
                </code>
              </li>
              <li>
                Configure the OpenWeatherMap API key in your backend:
                <code className="block mt-1 p-2 bg-red-100 rounded text-xs">
                  OPENWEATHER_API_KEY=6b7b08d1ac96feadd62bc85f090a81d6
                </code>
              </li>
              <li>
                Set the API URL environment variable in Vercel Project Settings:
                <code className="block mt-1 p-2 bg-red-100 rounded text-xs">
                  NEXT_PUBLIC_API_URL=http://localhost:8000
                </code>
              </li>
            </ol>
          </div>
        </div>

        <Button onClick={retryConnection} disabled={isRetrying} className="w-full bg-transparent" variant="outline">
          {isRetrying ? (
            <>
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              Retrying...
            </>
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry Connection
            </>
          )}
        </Button>

        <div className="text-xs text-red-600">
          <strong>Note:</strong> The app will use mock data for demonstration until the backend is connected.
        </div>
      </CardContent>
    </Card>
  )
}