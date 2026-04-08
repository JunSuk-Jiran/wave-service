import { differenceInDays } from 'date-fns'
import type { PeriodType } from '@/types/statistics'
import { STORAGE_METRICS } from './constants'

export function formatCompactNumber(value: number): string {
  if (value >= 1_000_000) {
    const formatted = (value / 1_000_000).toFixed(1)
    return `${formatted.replace(/\.0$/, '')}M`
  }
  if (value >= 1_000) {
    const formatted = (value / 1_000).toFixed(1)
    return `${formatted.replace(/\.0$/, '')}K`
  }
  return value.toLocaleString()
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_073_741_824) {
    return `${(bytes / 1_073_741_824).toFixed(2)} GB`
  }
  if (bytes >= 1_048_576) {
    return `${(bytes / 1_048_576).toFixed(2)} MB`
  }
  if (bytes >= 1_024) {
    return `${(bytes / 1_024).toFixed(2)} KB`
  }
  return `${bytes} B`
}

export function formatMetricValue(type: string, value: number): string {
  if (STORAGE_METRICS.has(type)) {
    return formatBytes(value)
  }
  return formatCompactNumber(value)
}

export function calculatePeriodType(startDate: Date, endDate: Date): PeriodType {
  const days = differenceInDays(endDate, startDate)
  if (days <= 31) return 'daily'
  if (days <= 90) return 'weekly'
  return 'monthly'
}

export function calculateMaxRow(startDate: Date, endDate: Date, type: PeriodType): number {
  const days = differenceInDays(endDate, startDate)
  let dataPoints: number
  switch (type) {
    case 'daily':
      dataPoints = days
      break
    case 'weekly':
      dataPoints = Math.ceil(days / 7)
      break
    case 'monthly':
      dataPoints = Math.ceil(days / 30)
      break
  }
  return Math.min(dataPoints, 30)
}

export function formatFluctuation(value: number): {
  text: string
  color: string
  icon: 'up' | 'down' | 'dash'
} {
  if (value > 0) {
    return { text: `${value.toFixed(1)}%`, color: 'text-emerald-600 bg-emerald-50', icon: 'up' }
  }
  if (value < 0) {
    return {
      text: `${Math.abs(value).toFixed(1)}%`,
      color: 'text-red-600 bg-red-50',
      icon: 'down',
    }
  }
  return { text: '—', color: 'text-slate-400 bg-slate-50', icon: 'dash' }
}
