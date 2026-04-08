import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'
import { getTotalStatistics } from '@/services/statisticsService'
import type { TotalStatistic } from '@/types/statistics'
import { METRIC_GROUPS } from './constants'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { formatFluctuation, formatMetricValue } from './utils'

const FluctuationBadge = ({ fluctuation }: { fluctuation: number }) => {
  const { text, color, icon } = formatFluctuation(fluctuation)
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-medium ${color}`}
    >
      {icon === 'up' && <ArrowUp className="h-3 w-3" />}
      {icon === 'down' && <ArrowDown className="h-3 w-3" />}
      {icon === 'dash' && <Minus className="h-3 w-3" />}
      {text}
    </span>
  )
}

const KpiSection = () => {
  const { t } = useTranslation()
  const { data, loading, error } = useStatisticsFetch<TotalStatistic[]>(getTotalStatistics, [])

  if (error) {
    return <p className="text-sm text-red-600">{t('statistics-error')}</p>
  }

  const statMap = new Map<string, TotalStatistic>((data ?? []).map((s) => [s.type, s]))

  return (
    <div className="space-y-6">
      {METRIC_GROUPS.map((group) => (
        <div key={group.key}>
          <h2 className="mb-3 text-sm font-semibold text-slate-500 uppercase tracking-wide">
            {t(group.labelKey)}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {group.metrics.map((metric) => {
              if (loading) {
                return (
                  <div
                    key={metric}
                    className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <Skeleton className="mb-2 h-3 w-20" />
                    <Skeleton className="mb-1 h-6 w-16" />
                    <Skeleton className="h-5 w-12" />
                  </div>
                )
              }

              const stat = statMap.get(metric)
              const value = stat?.value ?? 0
              const fluctuation = stat?.fluctuation ?? 0
              const i18nKey = `statistics-metric-${metric.replace(/_/g, '-')}`

              return (
                <div
                  key={metric}
                  className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <p className="mb-1 truncate text-xs text-slate-500">{t(i18nKey)}</p>
                  <p className="mb-1 text-xl font-bold text-slate-900">
                    {formatMetricValue(metric, value)}
                  </p>
                  <FluctuationBadge fluctuation={fluctuation} />
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

export default KpiSection
