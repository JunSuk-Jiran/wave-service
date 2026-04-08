import { useTranslation } from 'react-i18next'
import KpiSection from './KpiSection'
import TrendSection from './TrendSection'
import RankingSection from './RankingSection'
import OsSection from './OsSection'

const StatisticsDashboard = () => {
  const { t } = useTranslation()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">{t('statistics-dashboard')}</h1>
      <KpiSection />
      <TrendSection />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RankingSection />
        <OsSection />
      </div>
    </div>
  )
}

export default StatisticsDashboard
