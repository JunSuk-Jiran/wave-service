import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { Crown, Medal, RotateCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { getRankings } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { RANKING_TABS } from './constants'
import { formatBytes, formatCompactNumber } from './utils'
import type { RankingsResponse, RankingItem } from '@/types/statistics'

const RANK_ICONS: Record<number, React.ReactNode> = {
  1: <Crown className="h-3.5 w-3.5 text-amber-500" />,
  2: <Medal className="h-3.5 w-3.5 text-slate-400" />,
  3: <Medal className="h-3.5 w-3.5 text-orange-400" />,
}

const RANK_BG: Record<number, string> = {
  1: 'bg-amber-50',
  2: 'bg-slate-50',
  3: 'bg-orange-50',
}

const RankingSection = () => {
  const { t, i18n } = useTranslation()
  const [activeTab, setActiveTab] = useState<string>(RANKING_TABS[0].key)

  const { data, loading, error, refetch } = useStatisticsFetch<RankingsResponse>(
    (signal) => getRankings({ max_row: 5 }, signal),
    [],
  )

  const formatValue = (tab: string, value: number): string => {
    if (tab === 'file_size') return formatBytes(value)
    return formatCompactNumber(value, i18n.language)
  }

  const items: RankingItem[] = data?.[activeTab] ?? []
  const maxValue = items[0]?.value ?? 1

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">{t('statistics-ranking-title')}</h2>

      {/* Segmented control tabs */}
      <div className="mb-5 flex overflow-x-auto rounded-lg bg-slate-100 p-0.5" role="tablist">
        {RANKING_TABS.map((tab) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
              activeTab === tab.key
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>

      {/* Content */}
      {error && (
        <div className="flex flex-col items-center gap-2 py-6">
          <p className="text-sm text-red-500">{t('statistics-error')}</p>
          <Button variant="outline" size="sm" onClick={refetch} className="gap-1.5">
            <RotateCw className="h-3.5 w-3.5" />
            {t('statistics-retry')}
          </Button>
        </div>
      )}

      {!error && loading && (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2.5">
              <Skeleton className="h-7 w-7 shrink-0 rounded-full" />
              <Skeleton className="h-4 flex-1 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </div>
          ))}
        </div>
      )}

      {!error && !loading && items.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-400">{t('statistics-no-data')}</p>
      )}

      {!error && !loading && items.length > 0 && (
        <div className="space-y-1.5">
          {items.map((item) => {
            const barWidth = maxValue > 0 ? (item.value / maxValue) * 100 : 0
            const icon = RANK_ICONS[item.ranking]
            const bgClass = RANK_BG[item.ranking] ?? ''

            return (
              <div
                key={`${item.ranking}-${item.company_id}`}
                className={`group relative overflow-hidden rounded-lg transition-colors ${bgClass || 'hover:bg-slate-50'}`}
              >
                {/* Background progress bar */}
                <div
                  className="absolute inset-y-0 left-0 rounded-lg bg-slate-100/60 transition-all"
                  style={{ width: `${barWidth}%` }}
                />
                <div className="relative flex items-center gap-3 px-3 py-2.5">
                  {/* Rank badge */}
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center">
                    {icon ? (
                      icon
                    ) : (
                      <span className="text-sm font-semibold text-slate-400">{item.ranking}</span>
                    )}
                  </span>
                  {/* Company name */}
                  <Link
                    to="/companies/$companyId"
                    params={{ companyId: String(item.company_id) }}
                    search={{ tab: 'statistics' }}
                    className="flex-1 truncate text-sm font-medium text-slate-800 transition-colors group-hover:text-slate-600"
                  >
                    {item.company_name || t('statistics-unknown-company')}
                  </Link>
                  {/* Value */}
                  <span className="shrink-0 text-sm font-semibold tabular-nums text-slate-700">
                    {formatValue(activeTab, item.value)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default RankingSection
