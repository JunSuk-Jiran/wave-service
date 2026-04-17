import { useState, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { format, subMonths } from 'date-fns'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import type { PieLabelRenderProps } from 'recharts'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getAgentDistributions } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { OS_PERIOD_OPTIONS, PLATFORM_COLORS, PLATFORM_LABELS } from './constants'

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
      fontSize={13}
      fontWeight={600}
    >
      {percentage}%
    </text>
  )
}

const OsSection = () => {
  const { t } = useTranslation()
  const [afterMonths, setAfterMonths] = useState<number>(1)
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const { data, loading, error, refetch } = useStatisticsFetch(
    (signal) => {
      const after_date = format(subMonths(new Date(), afterMonths), 'yyyy-MM-dd')
      return getAgentDistributions({ after_date }, signal)
    },
    [afterMonths],
  )

  const totalCount = data?.reduce((sum, d) => sum + d.total_count, 0) ?? 0

  const chartData = useMemo(
    () =>
      data?.map((d) => ({
        name: PLATFORM_LABELS[d.type] ?? d.type,
        value: d.total_count,
        type: d.type,
        percentage: totalCount > 0 ? ((d.total_count / totalCount) * 100).toFixed(1) : '0',
      })) ?? [],
    [data, totalCount],
  )

  const selectedDistribution = data?.find((d) => d.type === selectedPlatform) ?? null

  const isInitialLoading = loading && !data

  const handlePieClick = useCallback(
    (_: unknown, index: number) => {
      const type = chartData[index]?.type
      if (type) setSelectedPlatform((prev) => (prev === type ? null : type))
    },
    [chartData],
  )

  if (error) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white py-8 shadow-sm">
        <p className="text-sm text-red-500">{t('statistics-error')}</p>
        <Button variant="outline" size="sm" onClick={refetch} className="gap-1.5">
          <RotateCw className="h-3.5 w-3.5" />
          {t('statistics-retry')}
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{t('statistics-os-title')}</h2>
        <Select value={String(afterMonths)} onValueChange={(val) => setAfterMonths(Number(val))}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {OS_PERIOD_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={String(option.value)}>
                {t(option.labelKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isInitialLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-6 md:grid-cols-2 ${loading ? 'opacity-50 transition-opacity' : ''}`}
        >
          <div>
            <div className="relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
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
                    {chartData.map((entry) => (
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
            <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-1.5">
              {chartData.map((entry) => (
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
            <p className="mt-2 text-center text-xs text-slate-400">
              {t('statistics-os-click-hint')}
            </p>
          </div>

          <div>
            {selectedDistribution ? (
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: PLATFORM_COLORS[selectedDistribution.type] ?? '#94a3b8',
                    }}
                  />
                  <span className="text-sm font-medium text-slate-700">
                    {PLATFORM_LABELS[selectedDistribution.type] ?? selectedDistribution.type}
                  </span>
                  <span className="text-xs text-slate-400">
                    {selectedDistribution.total_count.toLocaleString()}
                    {t('statistics-os-unit')}
                  </span>
                </div>
                <div className="max-h-72 space-y-1.5 overflow-y-auto pr-2">
                  {selectedDistribution.os_info.map((info) => {
                    const pct =
                      selectedDistribution.total_count > 0
                        ? (info.count / selectedDistribution.total_count) * 100
                        : 0
                    return (
                      <div key={info.version} className="group">
                        <div className="mb-0.5 flex items-center justify-between text-sm">
                          <span className="text-slate-600">{info.version}</span>
                          <span className="font-medium text-slate-800">
                            {info.count.toLocaleString()}
                            <span className="ml-1 text-xs text-slate-400">({pct.toFixed(1)}%)</span>
                          </span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full transition-all"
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
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                {t('statistics-os-select-platform')}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default OsSection
