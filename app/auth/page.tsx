"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"
import { LanguageSelector } from "@/components/language-selector"
import { useAuth } from "@/lib/auth"
import { Sprout } from "lucide-react"

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const { user, loading } = useAuth()
  const router = useRouter()

  console.log("[v0] Auth page - user:", user, "loading:", loading)

  useEffect(() => {
    if (user && !loading) {
      console.log("[v0] User authenticated, redirecting to dashboard")
      router.push("/dashboard")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Sprout className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-secondary/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="flex items-center justify-center mb-4">
            <Sprout className="h-12 w-12 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-primary">CropPredict</h1>
          </div>
          <p className="text-muted-foreground">Smart farming with AI-powered crop predictions</p>
        </div>

        <div className="flex justify-center">
          <LanguageSelector />
        </div>

        {isLogin ? (
          <LoginForm onToggleMode={() => setIsLogin(false)} />
        ) : (
          <RegisterForm onToggleMode={() => setIsLogin(true)} />
        )}
      </div>
    </div>
  )
}