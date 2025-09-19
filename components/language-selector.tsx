"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useTranslation, type Language } from "@/lib/i18n"
import { Globe } from "lucide-react"

const languages = [
  { code: "en" as Language, name: "English", flag: "🇺🇸" },
  { code: "od" as Language, name: "ଓଡ଼ିଆ", flag: "🇮🇳" },
  { code: "hi" as Language, name: "हिन्दी", flag: "🇮🇳" },
]

export function LanguageSelector() {
  const { language, changeLanguage } = useTranslation()

  const currentLanguage = languages.find((lang) => lang.code === language)

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 bg-transparent">
          <Globe className="h-4 w-4" />
          {currentLanguage?.flag} {currentLanguage?.name}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {languages.map((lang) => (
          <DropdownMenuItem key={lang.code} onClick={() => changeLanguage(lang.code)} className="gap-2">
            {lang.flag} {lang.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}