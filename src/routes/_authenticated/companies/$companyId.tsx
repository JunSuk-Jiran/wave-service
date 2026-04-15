import { createFileRoute } from '@tanstack/react-router'
import CompanyDetailPage from '@/components/company/CompanyDetailPage'

type TabValue = 'users' | 'agents' | 'statistics' | 'policies'
const VALID_TABS: TabValue[] = ['users', 'agents', 'statistics', 'policies']

export const Route = createFileRoute('/_authenticated/companies/$companyId')({
  component: CompanyDetailPage,
  validateSearch: (search: Record<string, unknown>) => ({
    tab: VALID_TABS.includes(search.tab as TabValue) ? (search.tab as TabValue) : undefined,
  }),
})
