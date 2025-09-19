"use client"

import { Button } from "@/components/ui/button"
import { LanguageSelector } from "@/components/language-selector"
import { useAuth } from "@/lib/auth"
import { useTranslation } from "@/lib/i18n"
import { Sprout, LogOut, Menu } from "lucide-react"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"

export function DashboardHeader() {
  const { user, logout } = useAuth()
  const { t } = useTranslation()

  return (
    <header className="border-b bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Sprout className="h-6 w-6 sm:h-8 sm:w-8 text-primary" />
            <div>
              <h1 className="text-lg sm:text-2xl font-bold text-primary">CropPredict</h1>
              <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">
                {t.welcome}, {user?.name}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSelector />
            <Button variant="outline" size="sm" onClick={logout} className="gap-2 bg-transparent">
              <LogOut className="h-4 w-4" />
              {t.logout}
            </Button>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="bg-transparent">
                  <Menu className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px]">
                <div className="flex flex-col gap-4 mt-8">
                  <div className="text-center pb-4 border-b">
                    <p className="text-sm text-muted-foreground">
                      {t.welcome}, {user?.name}
                    </p>
                  </div>
                  <LanguageSelector />
                  <Button variant="outline" onClick={logout} className="gap-2 bg-transparent">
                    <LogOut className="h-4 w-4" />
                    {t.logout}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}