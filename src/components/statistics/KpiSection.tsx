import { useTranslation } from 'react-i18next'
import { RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getTotalStatistics } from '@/services/statisticsService'
import type { TotalStatistic } from '@/types/statistics'
import FluctuationBadge from './FluctuationBadge'
import { KPI_GROUP_ACCENT_COLORS, METRIC_GROUPS } from './constants'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { formatMetricValue } from './utils'

const KpiSection = () => {
  const { t, i18n } = useTranslation()
  const { data, loading, error, refetch } = useStatisticsFetch<TotalStatistic[]>(
    getTotalStatistics,
    [],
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

  const statMap = new Map<string, TotalStatistic>((data ?? []).map((s) => [s.type, s]))

  return (
    <div className="space-y-5">
      {METRIC_GROUPS.map((group) => {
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
                if (loading) {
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
                const i18nKey = `statistics-metric-${metric.replace(/_/g, '-')}`

                return (
                  <div
                    key={metric}
                    className={`rounded-xl border border-slate-100 border-l-[3px] ${accentColor} bg-white px-4 py-3.5 shadow-sm transition-all hover:shadow-md`}
                    title={value.toLocaleString()}
                  >
                    <p className="mb-1.5 truncate text-xs font-medium text-slate-400">
                      {t(i18nKey)}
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
  )
}

export default KpiSection
