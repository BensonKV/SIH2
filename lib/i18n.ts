"use client"

// Internationalization support for English, Odia, and Hindi
import { useState, useEffect } from "react"

export type Language = "en" | "od" | "hi"

export interface Translations {
  // Authentication
  login: string
  register: string
  email: string
  password: string
  name: string
  loginButton: string
  registerButton: string
  logout: string

  // Dashboard
  dashboard: string
  welcome: string
  weatherData: string
  soilData: string
  temperature: string
  humidity: string
  precipitation: string
  windSpeed: string
  phLevel: string
  organicCarbon: string
  nitrogen: string
  phosphorus: string
  potassium: string
  soilType: string

  // Prediction
  getPrediction: string
  cropPrediction: string
  selectCrop: string
  farmSize: string
  submit: string
  cancel: string

  // Common
  loading: string
  error: string
  success: string
  close: string
}

const translations: Record<Language, Translations> = {
  en: {
    // Authentication
    login: "Login",
    register: "Register",
    email: "Email",
    password: "Password",
    name: "Name",
    loginButton: "Sign In",
    registerButton: "Create Account",
    logout: "Logout",

    // Dashboard
    dashboard: "Dashboard",
    welcome: "Welcome",
    weatherData: "Weather Data",
    soilData: "Soil Data",
    temperature: "Temperature",
    humidity: "Humidity",
    precipitation: "Precipitation",
    windSpeed: "Wind Speed",
    phLevel: "pH Level",
    organicCarbon: "Organic Carbon",
    nitrogen: "Nitrogen",
    phosphorus: "Phosphorus",
    potassium: "Potassium",
    soilType: "Soil Type",

    // Prediction
    getPrediction: "Get Prediction",
    cropPrediction: "Crop Prediction",
    selectCrop: "Select Crop",
    farmSize: "Farm Size (acres)",
    submit: "Submit",
    cancel: "Cancel",

    // Common
    loading: "Loading...",
    error: "Error",
    success: "Success",
    close: "Close",
  },
  od: {
    // Authentication (Odia)
    login: "ଲଗଇନ୍",
    register: "ପଞ୍ଜୀକରଣ",
    email: "ଇମେଲ୍",
    password: "ପାସୱାର୍ଡ",
    name: "ନାମ",
    loginButton: "ସାଇନ୍ ଇନ୍",
    registerButton: "ଖାତା ସୃଷ୍ଟି କରନ୍ତୁ",
    logout: "ଲଗଆଉଟ୍",

    // Dashboard
    dashboard: "ଡ୍ୟାସବୋର୍ଡ",
    welcome: "ସ୍ୱାଗତ",
    weatherData: "ପାଣିପାଗ ତଥ୍ୟ",
    soilData: "ମାଟି ତଥ୍ୟ",
    temperature: "ତାପମାତ୍ରା",
    humidity: "ଆର୍ଦ୍ରତା",
    precipitation: "ବର୍ଷା",
    windSpeed: "ପବନ ବେଗ",
    phLevel: "pH ସ୍ତର",
    organicCarbon: "ଜୈବିକ କାର୍ବନ",
    nitrogen: "ନାଇଟ୍ରୋଜେନ",
    phosphorus: "ଫସଫରସ",
    potassium: "ପୋଟାସିୟମ",
    soilType: "ମାଟି ପ୍ରକାର",

    // Prediction
    getPrediction: "ପୂର୍ବାନୁମାନ ପାଆନ୍ତୁ",
    cropPrediction: "ଫସଲ ପୂର୍ବାନୁମାନ",
    selectCrop: "ଫସଲ ବାଛନ୍ତୁ",
    farmSize: "ଚାଷ ଜମି ଆକାର (ଏକର)",
    submit: "ଦାଖଲ କରନ୍ତୁ",
    cancel: "ବାତିଲ",

    // Common
    loading: "ଲୋଡ୍ ହେଉଛି...",
    error: "ତ୍ରୁଟି",
    success: "ସଫଳତା",
    close: "ବନ୍ଦ କରନ୍ତୁ",
  },
  hi: {
    // Authentication (Hindi)
    login: "लॉगिन",
    register: "पंजीकरण",
    email: "ईमेल",
    password: "पासवर्ड",
    name: "नाम",
    loginButton: "साइन इन",
    registerButton: "खाता बनाएं",
    logout: "लॉगआउट",

    // Dashboard
    dashboard: "डैशबोर्ड",
    welcome: "स्वागत",
    weatherData: "मौसम डेटा",
    soilData: "मिट्टी डेटा",
    temperature: "तापमान",
    humidity: "नमी",
    precipitation: "वर्षा",
    windSpeed: "हवा की गति",
    phLevel: "pH स्तर",
    organicCarbon: "जैविक कार्बन",
    nitrogen: "नाइट्रोजन",
    phosphorus: "फास्फोरस",
    potassium: "पोटेशियम",
    soilType: "मिट्टी का प्रकार",

    // Prediction
    getPrediction: "भविष्यवाणी प्राप्त करें",
    cropPrediction: "फसल भविष्यवाणी",
    selectCrop: "फसल चुनें",
    farmSize: "खेत का आकार (एकड़)",
    submit: "जमा करें",
    cancel: "रद्द करें",

    // Common
    loading: "लोड हो रहा है...",
    error: "त्रुटि",
    success: "सफलता",
    close: "बंद करें",
  },
}

export function useTranslation() {
  const [language, setLanguage] = useState<Language>("en")

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language
    if (savedLanguage && translations[savedLanguage]) {
      setLanguage(savedLanguage)
    }
  }, [])

  const changeLanguage = (lang: Language) => {
    setLanguage(lang)
    localStorage.setItem("language", lang)
  }

  return {
    t: translations[language],
    language,
    changeLanguage,
  }
}