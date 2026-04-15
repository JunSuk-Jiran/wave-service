import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { RotateCw } from 'lucide-react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { PieLabelRenderProps } from 'recharts'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useStatisticsFetch } from '@/components/statistics/hooks/useStatisticsFetch'
import {
  getCompanyTotalStatistics,
  getCompanyAgentDistributions,
  getCompanyPeriodStatistics,
} from '@/services/statisticsService'
import {
  COMPANY_KPI_GROUPS,
  COMPANY_CHART_GROUPS,
  KPI_GROUP_ACCENT_COLORS,
  METRIC_COLORS,
  PERIOD_LABEL_KEYS,
  NEW_PERIOD_PRESETS,
  PLATFORM_COLORS,
  PLATFORM_LABELS,
} from '@/components/statistics/constants'
import FluctuationBadge from '@/components/statistics/FluctuationBadge'
import {
  formatMetricValue,
  formatBytes,
  formatCompactBytes,
  formatCompactNumber,
  formatTooltipDate,
  formatXAxisTick,
  calculatePeriodType,
  calculateMaxRow,
  metricToI18nKey,
  presetToDateRange,
} from '@/components/statistics/utils'
import DateRangePicker from '@/components/statistics/DateRangePicker'
import type { TotalStatistic, AgentDistribution, PeriodStatistic } from '@/types/statistics'

type GroupKey = 'core' | 'communication' | 'content' | 'storage'

const RADIAN = Math.PI / 180

const renderOuterLabel = (props: PieLabelRenderProps) => {
  const { cx, cy, midAngle, outerRadius, fill } = props as {
    cx: number
    cy: number
    midAngle: number
    outerRadius: number
    fill: string
  }
  const percentage = (props as unknown as { percentage: string }).percentage
  const radius = outerRadius + 20
  const x = cx + radius * Math.cos(-midAngle * RADIAN)
  const y = cy + radius * Math.sin(-midAngle * RADIAN)
  if (Number(percentage) < 3) return null
  return (
    <text
      x={x}
      y={y}
      fill={fill}
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={12}
      fontWeight={600}
    >
      {percentage}%
    </text>
  )
}

const CompanyStatsTab = ({ companyId }: { companyId: number }) => {
  const { t, i18n } = useTranslation()
  const [activePreset, setActivePreset] = useState<string>('1m')
  const [customStartDate, setCustomStartDate] = useState<Date | null>(null)
  const [customEndDate, setCustomEndDate] = useState<Date | null>(null)
  const [activeGroup, setActiveGroup] = useState<GroupKey>('core')
  const [hiddenMetrics, setHiddenMetrics] = useState<Set<string>>(new Set())
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const isCustom = activePreset === 'custom'

  const { startDate, endDate } = useMemo(() => {
    if (isCustom && customStartDate && customEndDate) {
      return { startDate: customStartDate, endDate: customEndDate }
    }
    const range = presetToDateRange(activePreset)
    return { startDate: range.start, endDate: range.end }
  }, [activePreset, isCustom, customStartDate, customEndDate])

  const periodType = calculatePeriodType(startDate, endDate)

  const {
    data: kpiData,
    loading: kpiLoading,
    error: kpiError,
    refetch: kpiRefetch,
  } = useStatisticsFetch<TotalStatistic[]>(
    (signal) => getCompanyTotalStatistics(companyId, signal),
    [companyId],
  )

  const {
    data: trendData,
    loading: trendLoading,
    error: trendError,
    refetch: trendRefetch,
  } = useStatisticsFetch<PeriodStatistic[]>(
    (signal) =>
      getCompanyPeriodStatistics(
        companyId,
        {
          type: periodType,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          max_row: calculateMaxRow(startDate, endDate, periodType),
        },
        signal,
      ),
    [companyId, startDate.getTime(), endDate.getTime()],
  )

  const {
    data: osData,
    loading: osLoading,
    error: osError,
    refetch: osRefetch,
  } = useStatisticsFetch<AgentDistribution[]>(
    (signal) => getCompanyAgentDistributions(companyId, undefined, signal),
    [companyId],
  )

  const activeGroupConfig = COMPANY_CHART_GROUPS.find((g) => g.key === activeGroup)
  const isStorageGroup = activeGroup === 'storage'
  const visibleMetrics = activeGroupConfig?.metrics.filter((m) => !hiddenMetrics.has(m)) ?? []

  const yDomain = useMemo<[number, number | string]>(() => {
    if (!trendData || trendData.length === 0 || visibleMetrics.length === 0) return [0, 'auto']
    const maxVal = Math.max(
      ...trendData.flatMap((row) =>
        visibleMetrics.map((m) => Number((row as unknown as Record<string, unknown>)[m]) || 0),
      ),
    )
    return maxVal === 0 ? [0, 1] : [0, 'auto']
  }, [trendData, visibleMetrics])

  const handlePresetChange = useCallback((key: string) => {
    setActivePreset(key)
    setCustomStartDate(null)
    setCustomEndDate(null)
  }, [])

  const handleCustomDateChange = useCallback((start: Date, end: Date) => {
    setActivePreset('custom')
    setCustomStartDate(start)
    setCustomEndDate(end)
  }, [])

  const handleGroupChange = useCallback((key: GroupKey) => {
    setActiveGroup(key)
    setHiddenMetrics(new Set())
  }, [])

  const toggleMetric = useCallback((metric: string) => {
    setHiddenMetrics((prev) => {
      const next = new Set(prev)
      if (next.has(metric)) next.delete(metric)
      else next.add(metric)
      return next
    })
  }, [])

  const statMap = new Map<string, TotalStatistic>((kpiData ?? []).map((s) => [s.type, s]))

  const osTotalCount = osData?.reduce((sum, d) => sum + d.total_count, 0) ?? 0
  const osChartData = useMemo(
    () =>
      osData?.map((d) => ({
        name: PLATFORM_LABELS[d.type] ?? d.type,
        value: d.total_count,
        type: d.type,
        percentage: osTotalCount > 0 ? ((d.total_count / osTotalCount) * 100).toFixed(1) : '0',
      })) ?? [],
    [osData, osTotalCount],
  )

  const selectedDistribution = osData?.find((d) => d.type === selectedPlatform) ?? null

  const handlePieClick = useCallback(
    (_: unknown, index: number) => {
      const type = osChartData[index]?.type
      if (type) setSelectedPlatform((prev) => (prev === type ? null : type))
    },
    [osChartData],
  )

  return (
    <div className="space-y-5 pt-4">
      {/* KPI Cards - matches dashboard KpiSection style */}
      {kpiError ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white py-8 shadow-sm">
          <p className="text-sm text-red-500">{t('statistics-error')}</p>
          <Button variant="outline" size="sm" onClick={kpiRefetch} className="gap-1.5">
            <RotateCw className="h-3.5 w-3.5" />
            {t('statistics-retry')}
          </Button>
        </div>
      ) : (
        <div className="space-y-5">
          {COMPANY_KPI_GROUPS.map((group) => {
            const accentColor = KPI_GROUP_ACCENT_COLORS[group.key] ?? 'border-l-slate-300'
            return (
              <div key={group.key}>
                <div className="mb-2.5 flex items-center gap-3">
                  <h2 className="shrink-0 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    {t(group.labelKey)}
                  </h2>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                  {group.metrics.map((metric) => {
                    if (kpiLoading) {
                      return (
                        <div
                          key={metric}
                          className={`rounded-xl border border-slate-100 border-l-[3px] ${accentColor} bg-white px-4 py-3.5`}
                        >
                          <Skeleton className="mb-2.5 h-3 w-20" />
                          <Skeleton className="mb-2 h-7 w-16" />
                          <Skeleton className="h-5 w-12" />
                        </div>
                      )
                    }

                    const stat = statMap.get(metric)
                    const value = stat?.value ?? 0
                    const fluctuation = stat?.fluctuation ?? 0

                    return (
                      <div
                        key={metric}
                        className={`rounded-xl border border-slate-100 border-l-[3px] ${accentColor} bg-white px-4 py-3.5 shadow-sm transition-all hover:shadow-md`}
                        title={value.toLocaleString()}
                      >
                        <p className="mb-1.5 truncate text-xs font-medium text-slate-400">
                          {t(metricToI18nKey(metric))}
                        </p>
                        <p className="mb-1.5 text-xl font-bold tabular-nums text-slate-900">
                          {formatMetricValue(metric, value, i18n.language)}
                        </p>
                        <FluctuationBadge fluctuation={fluctuation} />
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Period Trend Chart + OS Distribution - side by side on large screens */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Trend Chart - takes 2/3 */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 xl:col-span-2">
          <div className="mb-4 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg font-semibold text-slate-900">
                  {t('statistics-trend-title')}
                </h2>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                  {t(PERIOD_LABEL_KEYS[periodType])}
                </span>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-0.5" role="tablist">
                {COMPANY_CHART_GROUPS.map((group) => (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeGroup === group.key}
                    key={group.key}
                    onClick={() => handleGroupChange(group.key as GroupKey)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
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
            {/* Period preset buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              {NEW_PERIOD_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset.key}
                  onClick={() => handlePresetChange(preset.key)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                    activePreset === preset.key
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
                  }`}
                >
                  {t(preset.labelKey)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  if (!isCustom) {
                    setActivePreset('custom')
                    setCustomStartDate(startDate)
                    setCustomEndDate(endDate)
                  }
                }}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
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
            </div>
          </div>

          {/* Interactive legend */}
          {activeGroupConfig && !trendError && trendData && trendData.length > 0 && (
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
                      style={{ backgroundColor: METRIC_COLORS[metric] ?? '#94a3b8' }}
                    />
                    <span className="text-slate-600">{t(metricToI18nKey(metric))}</span>
                  </button>
                )
              })}
            </div>
          )}

          {trendError && (
            <div className="flex flex-col items-center gap-2 py-8">
              <p className="text-sm text-red-500">{t('statistics-error')}</p>
              <Button variant="outline" size="sm" onClick={trendRefetch} className="gap-1.5">
                <RotateCw className="h-3.5 w-3.5" />
                {t('statistics-retry')}
              </Button>
            </div>
          )}

          {!trendError && trendLoading && !trendData && (
            <Skeleton className="h-[300px] w-full rounded-lg" />
          )}

          {!trendError && !trendLoading && trendData?.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">{t('statistics-no-data')}</p>
          )}

          {!trendError && (!trendLoading || trendData) && trendData && trendData.length > 0 && (
            <div className={trendLoading ? 'opacity-50 transition-opacity' : ''}>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={trendData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <defs>
                    {visibleMetrics.map((metric) => (
                      <linearGradient
                        key={metric}
                        id={`company-gradient-${metric}`}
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
                      fill={`url(#company-gradient-${metric})`}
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
        </div>

        {/* OS Distribution - Donut Chart (takes 1/3) */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{t('statistics-os-title')}</h2>

          {osError ? (
            <div className="flex flex-col items-center gap-2 py-8">
              <p className="text-sm text-red-500">{t('statistics-error')}</p>
              <Button variant="outline" size="sm" onClick={osRefetch} className="gap-1.5">
                <RotateCw className="h-3.5 w-3.5" />
                {t('statistics-retry')}
              </Button>
            </div>
          ) : osLoading && !osData ? (
            <Skeleton className="h-64 w-full" />
          ) : osTotalCount === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              {t('statistics-os-no-agents')}
            </p>
          ) : (
            <div className={osLoading ? 'opacity-50 transition-opacity' : ''}>
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={osChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius="45%"
                      outerRadius="75%"
                      dataKey="value"
                      stroke="#ffffff"
                      strokeWidth={3}
                      onClick={handlePieClick}
                      style={{ cursor: 'pointer' }}
                      label={renderOuterLabel}
                      labelLine={false}
                      isAnimationActive={false}
                    >
                      {osChartData.map((entry) => (
                        <Cell
                          key={entry.type}
                          fill={PLATFORM_COLORS[entry.type] ?? '#94a3b8'}
                          opacity={
                            selectedPlatform === null || selectedPlatform === entry.type ? 1 : 0.35
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, _name, props) => {
                        const percentage = (props.payload as { percentage: string }).percentage
                        return [
                          `${Number(value).toLocaleString()}${t('statistics-os-unit')} (${percentage}%)`,
                        ]
                      }}
                      contentStyle={{
                        backgroundColor: 'white',
                        border: '1px solid #e2e8f0',
                        borderRadius: 8,
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
                {osChartData.map((entry) => (
                  <button
                    type="button"
                    key={entry.type}
                    onClick={() =>
                      setSelectedPlatform((prev) => (prev === entry.type ? null : entry.type))
                    }
                    className={`flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs transition-colors ${
                      selectedPlatform === entry.type
                        ? 'bg-slate-100 font-medium text-slate-800'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: PLATFORM_COLORS[entry.type] ?? '#94a3b8' }}
                    />
                    {entry.name}
                  </button>
                ))}
              </div>

              {/* Version detail */}
              {selectedDistribution && (
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-2 flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor: PLATFORM_COLORS[selectedDistribution.type] ?? '#94a3b8',
                      }}
                    />
                    <span className="text-xs font-medium text-slate-700">
                      {PLATFORM_LABELS[selectedDistribution.type] ?? selectedDistribution.type}
                    </span>
                    <span className="text-xs text-slate-400">
                      {selectedDistribution.total_count.toLocaleString()}
                      {t('statistics-os-unit')}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {selectedDistribution.os_info.map((info) => {
                      const pct =
                        selectedDistribution.total_count > 0
                          ? (info.count / selectedDistribution.total_count) * 100
                          : 0
                      return (
                        <div key={info.version}>
                          <div className="mb-0.5 flex items-center justify-between text-xs">
                            <span className="text-slate-600">{info.version}</span>
                            <span className="font-medium text-slate-800">
                              {info.count.toLocaleString()}
                              <span className="ml-1 text-slate-400">({pct.toFixed(1)}%)</span>
                            </span>
                          </div>
                          <div className="h-1 overflow-hidden rounded-full bg-slate-100">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${pct}%`,
                                backgroundColor:
                                  PLATFORM_COLORS[selectedDistribution.type] ?? '#94a3b8',
                              }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CompanyStatsTab
