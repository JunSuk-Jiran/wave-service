import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format, subMonths } from 'date-fns'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { getAgentDistributions } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { OS_PERIOD_OPTIONS, PLATFORM_COLORS, PLATFORM_LABELS } from './constants'

const OsSection = () => {
  const { t } = useTranslation()
  const [afterMonths, setAfterMonths] = useState<number>(1)
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)

  const after_date = format(subMonths(new Date(), afterMonths), 'yyyy-MM-dd')

  const { data, loading, error } = useStatisticsFetch(
    (signal) => getAgentDistributions({ after_date }, signal),
    [afterMonths],
  )

  const totalCount = data?.reduce((sum, d) => sum + d.total_count, 0) ?? 0

  const chartData =
    data?.map((d) => ({
      name: PLATFORM_LABELS[d.type] ?? d.type,
      value: d.total_count,
      type: d.type,
    })) ?? []

  const selectedDistribution = data?.find((d) => d.type === selectedPlatform) ?? null

  if (loading) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <Skeleton className="mb-4 h-6 w-48" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="rounded-lg border bg-white p-6 shadow-sm">
        <p className="text-sm text-red-500">{t('statistics-error')}</p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{t('statistics-os-title')}</h2>
        <Select
          value={String(afterMonths)}
          onValueChange={(val) => {
            setAfterMonths(Number(val))
            setSelectedPlatform(null)
          }}
        >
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

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
                onClick={(entry) => {
                  const type = (entry as unknown as { type: string }).type
                  setSelectedPlatform((prev) => (prev === type ? null : type))
                }}
                style={{ cursor: 'pointer' }}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.type}
                    fill={PLATFORM_COLORS[entry.type] ?? '#94a3b8'}
                    opacity={selectedPlatform === null || selectedPlatform === entry.type ? 1 : 0.3}
                  />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [Number(value), t('statistics-os-total')]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-slate-800">{totalCount}</span>
          </div>
        </div>

        <div>
          {selectedDistribution ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-slate-500">
                  <th className="pb-2 font-medium">{t('statistics-os-version')}</th>
                  <th className="pb-2 font-medium">{t('statistics-os-count')}</th>
                </tr>
              </thead>
              <tbody>
                {selectedDistribution.os_info.map((info) => (
                  <tr key={info.version} className="border-b last:border-0">
                    <td className="py-2 text-slate-700">{info.version}</td>
                    <td className="py-2 text-slate-700">{info.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              {t('statistics-os-no-agents')}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default OsSection
