"use client"

interface SoilGaugeProps {
  label: string
  value: number
  unit: string
  min: number
  max: number
  optimal?: { min: number; max: number }
  color?: string
}

export function SoilGauge({ label, value, unit, min, max, optimal, color = "cyan" }: SoilGaugeProps) {
  const percentage = ((value - min) / (max - min)) * 100
  const isOptimal = optimal ? value >= optimal.min && value <= optimal.max : false

  const getStatusColor = () => {
    if (isOptimal) return "text-green-600"
    if (value < min || value > max) return "text-red-600"
    return "text-yellow-600"
  }

  const getBarColor = () => {
    if (isOptimal) return "bg-green-500"
    if (value < min || value > max) return "bg-red-500"
    return "bg-yellow-500"
  }

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className={`text-sm font-semibold ${getStatusColor()}`}>
          {value} {unit}
        </span>
      </div>

      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getBarColor()}`}
          style={{ width: `${Math.min(Math.max(percentage, 0), 100)}%` }}
        />
      </div>

      {optimal && (
        <div className="text-xs text-gray-500">
          Optimal: {optimal.min} - {optimal.max} {unit}
        </div>
      )}
    </div>
  )
}