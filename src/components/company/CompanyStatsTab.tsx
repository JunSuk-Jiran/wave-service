import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { useStatisticsFetch } from '@/components/statistics/hooks/useStatisticsFetch'
import {
  getCompanyTotalStatistics,
  getCompanyAgentDistributions,
} from '@/services/statisticsService'
import { COMPANY_KPI_GROUPS, PLATFORM_LABELS } from '@/components/statistics/constants'
import { formatMetricValue, formatFluctuation } from '@/components/statistics/utils'
import type { TotalStatistic, AgentDistribution } from '@/types/statistics'

const CompanyStatsTab = ({ companyId }: { companyId: number }) => {
  const { t } = useTranslation()
  const [expandedPlatform, setExpandedPlatform] = useState<string | null>(null)

  const {
    data: kpiData,
    loading: kpiLoading,
    error: kpiError,
  } = useStatisticsFetch<TotalStatistic[]>(
    (signal) => getCompanyTotalStatistics(companyId, signal),
    [companyId],
  )

  const {
    data: osData,
    loading: osLoading,
    error: osError,
  } = useStatisticsFetch<AgentDistribution[]>(
    (signal) => getCompanyAgentDistributions(companyId, undefined, signal),
    [companyId],
  )

  const toI18nKey = (type: string) => `statistics-metric-${type.replace(/_/g, '-')}`

  const togglePlatform = (platform: string) => {
    setExpandedPlatform((prev) => (prev === platform ? null : platform))
  }

  const allZero = osData?.every((d) => d.total_count === 0) ?? false

  return (
    <div className="space-y-6 pt-4">
      {/* KPI Cards */}
      {kpiError ? (
        <p className="text-sm text-red-500">{t('statistics-error')}</p>
      ) : kpiLoading ? (
        <div className="space-y-4">
          {COMPANY_KPI_GROUPS.map((group) => (
            <div key={group.key}>
              <Skeleton className="mb-2 h-5 w-24" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {group.metrics.map((m) => (
                  <Skeleton key={m} className="h-20 rounded-xl" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {COMPANY_KPI_GROUPS.map((group) => {
            const items = group.metrics
              .map((m) => kpiData?.find((d) => d.type === m))
              .filter(Boolean) as TotalStatistic[]
            if (items.length === 0) return null
            return (
              <div key={group.key}>
                <h3 className="mb-2 text-sm font-medium text-slate-500">{t(group.labelKey)}</h3>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {items.map((item) => {
                    const fluct = formatFluctuation(item.fluctuation)
                    return (
                      <div
                        key={item.type}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3"
                      >
                        <p className="text-xs text-slate-500">{t(toI18nKey(item.type))}</p>
                        <p className="mt-1 text-lg font-semibold text-slate-900">
                          {formatMetricValue(item.type, item.value)}
                        </p>
                        <span
                          className={`mt-1 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium ${fluct.color}`}
                        >
                          {fluct.icon === 'up' && '↑'}
                          {fluct.icon === 'down' && '↓'}
                          {fluct.icon === 'dash' && '—'}
                          {fluct.text !== '—' && ` ${fluct.text}`}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* OS Distribution Cards */}
      <div>
        <h3 className="mb-3 text-sm font-medium text-slate-500">{t('statistics-os-title')}</h3>
        {osError ? (
          <p className="text-sm text-red-500">{t('statistics-error')}</p>
        ) : osLoading ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-xl" />
            ))}
          </div>
        ) : allZero ? (
          <p className="text-sm text-slate-500">{t('statistics-os-no-agents')}</p>
        ) : (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {osData?.map((dist) => (
                <button
                  key={dist.type}
                  type="button"
                  onClick={() => togglePlatform(dist.type)}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                    expandedPlatform === dist.type
                      ? 'border-primary-200 bg-primary-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {PLATFORM_LABELS[dist.type] ?? dist.type}
                    </p>
                    <p className="text-lg font-semibold text-slate-900">
                      {dist.total_count.toLocaleString()}
                    </p>
                  </div>
                  {expandedPlatform === dist.type ? (
                    <ChevronUp className="h-4 w-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-slate-400" />
                  )}
                </button>
              ))}
            </div>

            {expandedPlatform && (
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <h4 className="mb-2 text-sm font-medium text-slate-700">
                  {PLATFORM_LABELS[expandedPlatform] ?? expandedPlatform}
                </h4>
                <div className="space-y-1">
                  {osData
                    ?.find((d) => d.type === expandedPlatform)
                    ?.os_info.map((info) => (
                      <div
                        key={info.version}
                        className="flex items-center justify-between py-1 text-sm"
                      >
                        <span className="text-slate-600">{info.version}</span>
                        <span className="font-medium text-slate-900">
                          {info.count.toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CompanyStatsTab
