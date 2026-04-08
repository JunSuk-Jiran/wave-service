import { createFileRoute } from '@tanstack/react-router'
import StatisticsDashboard from '@/components/statistics/StatisticsDashboard'

export const Route = createFileRoute('/_authenticated/statistics/')({
  component: StatisticsDashboard,
})
