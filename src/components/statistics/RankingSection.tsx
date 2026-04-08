import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from '@tanstack/react-router'
import { Skeleton } from '@/components/ui/skeleton'
import { getRankings } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { RANKING_TABS } from './constants'
import { formatBytes, formatCompactNumber } from './utils'
import type { RankingsResponse, RankingItem } from '@/types/statistics'

const RankingSection = () => {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState<string>('users')

  const { data, loading, error } = useStatisticsFetch<RankingsResponse>(
    (signal) => getRankings({ max_row: 5 }, signal),
    [],
  )

  const formatValue = (tab: string, value: number): string => {
    if (tab === 'file_size') return formatBytes(value)
    return formatCompactNumber(value)
  }

  const renderContent = () => {
    if (loading) {
      return (
        <ul className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="flex items-center gap-3">
              <Skeleton className="h-5 w-5 shrink-0 rounded" />
              <Skeleton className="h-4 flex-1 rounded" />
              <Skeleton className="h-4 w-16 rounded" />
            </li>
          ))}
        </ul>
      )
    }

    if (error) {
      return <p className="py-6 text-center text-sm text-red-500">{t('statistics-error')}</p>
    }

    const items: RankingItem[] = data?.[activeTab] ?? []

    if (items.length === 0) {
      return <p className="py-6 text-center text-sm text-slate-400">{t('statistics-no-data')}</p>
    }

    return (
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.ranking} className="flex items-center gap-3">
            <span className="w-5 shrink-0 text-center text-sm font-semibold text-slate-400">
              {item.ranking}
            </span>
            <Link
              to="/companies/$companyId"
              params={{ companyId: String(item.company_id) }}
              search={{ tab: 'statistics' }}
              className="flex-1 truncate text-sm font-medium text-blue-600 hover:underline"
            >
              {item.company_name || t('statistics-unknown-company')}
            </Link>
            <span className="shrink-0 text-sm text-slate-600">
              {formatValue(activeTab, item.value)}
            </span>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">
        {t('statistics-ranking-title')}
      </h2>
      <div className="mb-4 flex gap-1 border-b border-slate-100">
        {RANKING_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={[
              'px-3 py-1.5 text-xs font-medium transition-colors',
              activeTab === tab.key
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-slate-500 hover:text-slate-700',
            ].join(' ')}
          >
            {t(tab.labelKey)}
          </button>
        ))}
      </div>
      {renderContent()}
    </div>
  )
}

export default RankingSection
