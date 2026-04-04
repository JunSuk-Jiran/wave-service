import { createFileRoute } from '@tanstack/react-router'
import CompanyDetailPage from '@/components/company/CompanyDetailPage'

export const Route = createFileRoute('/_authenticated/companies/$companyId')({
  component: CompanyDetailPage,
})
