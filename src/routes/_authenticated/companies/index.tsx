import { createFileRoute } from '@tanstack/react-router'
import CompanyListPage from '@/components/company/CompanyListPage'

export const Route = createFileRoute('/_authenticated/companies/')({
  component: CompanyListPage,
})
