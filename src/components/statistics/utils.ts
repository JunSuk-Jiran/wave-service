import { differenceInDays, format, subDays, subMonths, subYears } from 'date-fns'
import type { PeriodType } from '@/types/statistics'
import { STORAGE_METRICS } from './constants'

export const metricToI18nKey = (metric: string): string => {
  const withoutNew = metric.replace(/^new_/, '')
  return `statistics-metric-${withoutNew.replace(/_/g, '-')}`
}

export function formatTooltipDate(
  label: string | number | undefined,
  endDate?: string | null,
): string {
  try {
    const start = format(new Date(String(label)), 'yyyy/MM/dd')
    if (endDate) {
      const end = format(new Date(endDate), 'yyyy/MM/dd')
      if (start !== end) return `${start} ~ ${end}`
    }
    return start
  } catch {
    return String(label)
  }
}

export function formatXAxisTick(value: string, periodType: PeriodType): string {
  try {
    const date = new Date(value)
    if (periodType === 'yearly') return format(date, 'yyyy')
    if (periodType === 'monthly') return format(date, 'yy/MM')
    return format(date, 'MM/dd')
  } catch {
    return value
  }
}

const COMPACT_UNITS = {
  ko: { large: { divisor: 100_000_000, unit: '억' }, medium: { divisor: 10_000, unit: '만' } },
  ja: { large: { divisor: 100_000_000, unit: '億' }, medium: { divisor: 10_000, unit: '万' } },
  en: { large: { divisor: 1_000_000, unit: 'M' }, medium: { divisor: 1_000, unit: 'K' } },
} as const

export function formatCompactNumber(value: number, locale: string = 'ko'): string {
  if (value < 0) return `-${formatCompactNumber(-value, locale)}`
  const units = COMPACT_UNITS[locale as keyof typeof COMPACT_UNITS] ?? COMPACT_UNITS.en
  if (value >= units.large.divisor) {
    const formatted = (value / units.large.divisor).toFixed(1)
    return `${formatted.replace(/\.0$/, '')}${units.large.unit}`
  }
  if (value >= units.medium.divisor) {
    const formatted = (value / units.medium.divisor).toFixed(1)
    return `${formatted.replace(/\.0$/, '')}${units.medium.unit}`
  }
  return value.toLocaleString()
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_099_511_627_776) {
    return `${(bytes / 1_099_511_627_776).toFixed(2)} TB`
  }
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

export function formatCompactBytes(bytes: number): string {
  if (bytes >= 1_099_511_627_776) {
    const v = (bytes / 1_099_511_627_776).toFixed(1)
    return `${v.replace(/\.0$/, '')} TB`
  }
  if (bytes >= 1_073_741_824) {
    const v = (bytes / 1_073_741_824).toFixed(1)
    return `${v.replace(/\.0$/, '')} GB`
  }
  if (bytes >= 1_048_576) {
    const v = (bytes / 1_048_576).toFixed(1)
    return `${v.replace(/\.0$/, '')} MB`
  }
  if (bytes >= 1_024) {
    const v = (bytes / 1_024).toFixed(1)
    return `${v.replace(/\.0$/, '')} KB`
  }
  return `${bytes} B`
}

export function formatMetricValue(type: string, value: number, locale: string = 'ko'): string {
  if (STORAGE_METRICS.has(type)) {
    return formatBytes(value)
  }
  return formatCompactNumber(value, locale)
}

export function calculatePeriodType(startDate: Date, endDate: Date): PeriodType {
  const days = differenceInDays(endDate, startDate)
  if (days <= 31) return 'daily'
  if (days <= 90) return 'weekly'
  if (days <= 365) return 'monthly'
  return 'yearly'
}

export function calculateMaxRow(startDate: Date, endDate: Date, type: PeriodType): number {
  const days = differenceInDays(endDate, startDate)
  let dataPoints: number
  switch (type) {
    case 'daily':
      dataPoints = days + 1
      break
    case 'weekly':
      dataPoints = Math.ceil(days / 7) + 1
      break
    case 'monthly':
      dataPoints = Math.ceil(days / 30) + 1
      break
    case 'yearly':
      dataPoints = Math.ceil(days / 365) + 1
      break
  }
  return Math.max(1, Math.min(dataPoints, 30))
}

export function presetToDateRange(key: string): { start: Date; end: Date } {
  const end = new Date()
  switch (key) {
    case '7d':
      return { start: subDays(end, 7), end }
    case '14d':
      return { start: subDays(end, 14), end }
    case '1m':
      return { start: subMonths(end, 1), end }
    case '3m':
      return { start: subMonths(end, 3), end }
    case '6m':
      return { start: subMonths(end, 6), end }
    case '1y':
      return { start: subYears(end, 1), end }
    case '3y':
      return { start: subYears(end, 3), end }
    case '5y':
      return { start: subYears(end, 5), end }
    default:
      return { start: subMonths(end, 1), end }
  }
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
