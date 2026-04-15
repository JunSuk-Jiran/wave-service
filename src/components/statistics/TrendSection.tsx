import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import type { PeriodStatistic } from '@/types/statistics'
import { getPeriodStatistics } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import {
  CHART_GROUPS,
  TOTAL_CHART_GROUPS,
  METRIC_COLORS,
  PERIOD_LABEL_KEYS,
  NEW_PERIOD_PRESETS,
  TOTAL_PERIOD_PRESETS,
} from './constants'
import {
  calculatePeriodType,
  calculateMaxRow,
  formatBytes,
  formatCompactBytes,
  formatCompactNumber,
  formatTooltipDate,
  formatXAxisTick,
  metricToI18nKey,
  presetToDateRange,
} from './utils'
import DateRangePicker from './DateRangePicker'

type GroupKey = 'core' | 'communication' | 'content' | 'storage'
type TrendMode = 'new' | 'total'

const DEFAULT_NEW_PRESET = '1m'
const DEFAULT_TOTAL_PRESET = '1m'

const TrendSection = () => {
  const { t, i18n } = useTranslation()
  const [trendMode, setTrendMode] = useState<TrendMode>('new')
  const [activePreset, setActivePreset] = useState<string>(DEFAULT_NEW_PRESET)
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null)
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null)
  const [activeGroup, setActiveGroup] = useState<GroupKey>('core')
  const [hiddenMetrics, setHiddenMetrics] = useState<Set<string>>(new Set())

  const isCustom = activePreset === 'custom'

  const { startDate, endDate } = useMemo(() => {
    if (isCustom && customStartDate && customEndDate) {
      return { startDate: customStartDate, endDate: customEndDate }
    }
    const range = presetToDateRange(activePreset)
    return { startDate: range.start, endDate: range.end }
  }, [activePreset, isCustom, customStartDate, customEndDate])

  const periodType = calculatePeriodType(startDate, endDate)

  const { data, loading, error, refetch } = useStatisticsFetch<PeriodStatistic[]>(
    (signal) => {
      return getPeriodStatistics(
        {
          type: periodType,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          max_row: calculateMaxRow(startDate, endDate, periodType),
        },
        signal,
      )
    },
    [startDate.getTime(), endDate.getTime()],
  )

  const chartGroups = trendMode === 'new' ? CHART_GROUPS : TOTAL_CHART_GROUPS
  const presets = trendMode === 'new' ? NEW_PERIOD_PRESETS : TOTAL_PERIOD_PRESETS
  const activeGroupConfig = chartGroups.find((g) => g.key === activeGroup)
  const isStorageGroup = activeGroup === 'storage'

  const visibleMetrics = activeGroupConfig?.metrics.filter((m) => !hiddenMetrics.has(m)) ?? []

  const yDomain = useMemo<[number, number | string]>(() => {
    if (!data || data.length === 0 || visibleMetrics.length === 0) return [0, 'auto']
    const maxVal = Math.max(
      ...data.flatMap((row) =>
        visibleMetrics.map((m) => Number((row as unknown as Record<string, unknown>)[m]) || 0),
      ),
    )
    return maxVal === 0 ? [0, 1] : [0, 'auto']
  }, [data, visibleMetrics])

  const handleModeChange = useCallback(
    (mode: TrendMode) => {
      if (mode === trendMode) return
      setTrendMode(mode)
      setActivePreset(mode === 'new' ? DEFAULT_NEW_PRESET : DEFAULT_TOTAL_PRESET)
      setCustomStartDate(null)
      setCustomEndDate(null)
      setHiddenMetrics(new Set())
    },
    [trendMode],
  )

  const handlePresetChange = useCallback((key: string) => {
    setActivePreset(key)
    setCustomStartDate(null)
    setCustomEndDate(null)
  }, [])

  const handleGroupChange = useCallback((key: GroupKey) => {
    setActiveGroup(key)
    setHiddenMetrics(new Set())
  }, [])

  const toggleMetric = useCallback((metric: string) => {
    setHiddenMetrics((prev) => {
      const next = new Set(prev)
      if (next.has(metric)) {
        next.delete(metric)
      } else {
        next.add(metric)
      }
      return next
    })
  }, [])

  const handleCustomDateChange = useCallback((start: Date, end: Date) => {
    setActivePreset('custom')
    setCustomStartDate(start)
    setCustomEndDate(end)
  }, [])

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold text-slate-900">{t('statistics-trend-title')}</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
            {t(PERIOD_LABEL_KEYS[periodType])}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {/* Mode toggle: 신규 / 누적 */}
          <div className="flex rounded-lg bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => handleModeChange('new')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                trendMode === 'new'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('statistics-trend-new')}
            </button>
            <button
              type="button"
              onClick={() => handleModeChange('total')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                trendMode === 'total'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {t('statistics-trend-total')}
            </button>
          </div>
          {/* Group tabs */}
          <div className="flex rounded-lg bg-slate-100 p-0.5" role="tablist">
            {chartGroups.map((group) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeGroup === group.key}
                key={group.key}
                onClick={() => handleGroupChange(group.key as GroupKey)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  activeGroup === group.key
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {t(group.labelKey)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Period preset buttons */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {presets.map((preset) => (
          <button
            type="button"
            key={preset.key}
            onClick={() => handlePresetChange(preset.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
              activePreset === preset.key
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
            }`}
          >
            {t(preset.labelKey)}
          </button>
        ))}
        {trendMode === 'new' && (
          <>
            <button
              type="button"
              onClick={() => {
                if (!isCustom) {
                  setActivePreset('custom')
                  setCustomStartDate(startDate)
                  setCustomEndDate(endDate)
                }
              }}
              className={`rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                isCustom
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
              }`}
            >
              {t('statistics-preset-custom')}
            </button>
            {isCustom && (
              <DateRangePicker
                startDate={customStartDate ?? startDate}
                endDate={customEndDate ?? endDate}
                onChangeRange={(start, end) => handleCustomDateChange(start, end)}
              />
            )}
          </>
        )}
      </div>

      {/* Interactive legend */}
      {activeGroupConfig && !error && data && data.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1.5">
          {activeGroupConfig.metrics.map((metric) => {
            const isHidden = hiddenMetrics.has(metric)
            return (
              <button
                type="button"
                key={metric}
                onClick={() => toggleMetric(metric)}
                className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs transition-all ${
                  isHidden ? 'opacity-40' : 'opacity-100'
                } hover:bg-slate-50`}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: METRIC_COLORS[metric] ?? '#94a3b8',
                  }}
                />
                <span className="text-slate-600">{t(metricToI18nKey(metric))}</span>
              </button>
            )
          })}
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center gap-2 py-8">
          <p className="text-sm text-red-500">{t('statistics-error')}</p>
          <Button variant="outline" size="sm" onClick={refetch} className="gap-1.5">
            <RotateCw className="h-3.5 w-3.5" />
            {t('statistics-retry')}
          </Button>
        </div>
      )}

      {!error && loading && !data && <Skeleton className="h-[350px] w-full rounded-lg" />}

      {!error && !loading && data?.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-400">{t('statistics-no-data')}</p>
      )}

      {!error && (!loading || data) && data && data.length > 0 && (
        <div className={loading ? 'opacity-50 transition-opacity' : ''}>
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
              <defs>
                {visibleMetrics.map((metric) => (
                  <linearGradient
                    key={metric}
                    id={`gradient-${metric}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor={METRIC_COLORS[metric] ?? '#94a3b8'}
                      stopOpacity={0.15}
                    />
                    <stop
                      offset="100%"
                      stopColor={METRIC_COLORS[metric] ?? '#94a3b8'}
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="start_date"
                tickFormatter={(v: string) => formatXAxisTick(v, periodType)}
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={{ stroke: '#e2e8f0' }}
                tickLine={false}
                dy={8}
              />
              <YAxis
                tickFormatter={(v: number) =>
                  isStorageGroup ? formatCompactBytes(v) : formatCompactNumber(v, i18n.language)
                }
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                dx={-4}
                domain={yDomain}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null
                  const visiblePayload = payload.filter(
                    (p) => !hiddenMetrics.has(String(p.dataKey)),
                  )
                  if (visiblePayload.length === 0) return null
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 shadow-lg">
                      <p className="mb-1.5 text-xs font-medium text-slate-500">
                        {formatTooltipDate(
                          label,
                          periodType !== 'daily'
                            ? (payload[0]?.payload as PeriodStatistic)?.end_date
                            : null,
                        )}
                      </p>
                      <div className="space-y-1">
                        {visiblePayload.map((entry) => (
                          <div
                            key={String(entry.dataKey)}
                            className="flex items-center justify-between gap-4"
                          >
                            <div className="flex items-center gap-1.5">
                              <span
                                className="inline-block h-2 w-2 rounded-full"
                                style={{ backgroundColor: String(entry.color) }}
                              />
                              <span className="text-xs text-slate-600">
                                {t(metricToI18nKey(String(entry.dataKey)))}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-slate-800">
                              {isStorageGroup
                                ? formatBytes(Number(entry.value))
                                : formatCompactNumber(Number(entry.value), i18n.language)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                }}
              />
              {visibleMetrics.map((metric) => (
                <Area
                  key={metric}
                  type="monotone"
                  dataKey={metric}
                  stroke={METRIC_COLORS[metric]}
                  fill={`url(#gradient-${metric})`}
                  strokeWidth={2}
                  dot={false}
                  activeDot={{
                    r: 4,
                    stroke: METRIC_COLORS[metric],
                    strokeWidth: 2,
                    fill: 'white',
                  }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default TrendSection
