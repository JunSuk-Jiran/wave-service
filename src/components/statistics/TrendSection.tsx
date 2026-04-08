import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { subDays } from 'date-fns'
import { format } from 'date-fns'
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import type { PeriodStatistic } from '@/types/statistics'
import { getPeriodStatistics } from '@/services/statisticsService'
import { useStatisticsFetch } from './hooks/useStatisticsFetch'
import { CHART_GROUPS, METRIC_COLORS } from './constants'
import { calculatePeriodType, calculateMaxRow, formatCompactNumber } from './utils'
import DateRangePicker from './DateRangePicker'

type GroupKey = 'core' | 'communication' | 'content'

const metricToI18nKey = (metric: string): string => {
  const withoutNew = metric.replace(/^new_/, '')
  return `statistics-metric-${withoutNew.replace(/_/g, '-')}`
}

const TrendSection = () => {
  const { t } = useTranslation()
  const [startDate, setStartDate] = useState<Date>(() => subDays(new Date(), 30))
  const [endDate, setEndDate] = useState<Date>(() => new Date())
  const [activeGroup, setActiveGroup] = useState<GroupKey>('core')

  const { data, loading, error } = useStatisticsFetch<PeriodStatistic[]>(
    (signal) => {
      const type = calculatePeriodType(startDate, endDate)
      return getPeriodStatistics(
        {
          type,
          start_date: format(startDate, 'yyyy-MM-dd'),
          end_date: format(endDate, 'yyyy-MM-dd'),
          max_row: calculateMaxRow(startDate, endDate, type),
        },
        signal,
      )
    },
    [startDate.getTime(), endDate.getTime()],
  )

  const activeGroupConfig = CHART_GROUPS.find((g) => g.key === activeGroup)

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold text-slate-900">{t('statistics-trend-title')}</h2>
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            {CHART_GROUPS.map((group) => (
              <button
                key={group.key}
                onClick={() => setActiveGroup(group.key as GroupKey)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeGroup === group.key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {t(group.labelKey)}
              </button>
            ))}
          </div>
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChangeStart={setStartDate}
            onChangeEnd={setEndDate}
          />
        </div>
      </div>

      {error && <p className="py-8 text-center text-sm text-red-500">{t('statistics-error')}</p>}

      {!error && loading && !data && <Skeleton className="h-[350px] w-full" />}

      {!error && (!loading || data) && data && (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <XAxis
              dataKey="start_date"
              tickFormatter={(value: string) => format(new Date(value), 'MM/dd')}
              tick={{ fontSize: 12 }}
            />
            <YAxis tickFormatter={formatCompactNumber} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(value) => [formatCompactNumber(Number(value))]} />
            <Legend formatter={(value: string) => t(metricToI18nKey(value))} />
            {activeGroupConfig?.metrics.map((metric) => (
              <Line
                key={metric}
                type="monotone"
                dataKey={metric}
                stroke={METRIC_COLORS[metric]}
                dot={false}
                strokeWidth={2}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}

export default TrendSection
