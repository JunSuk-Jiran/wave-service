import { createFileRoute } from '@tanstack/react-router'
import PolicyDetailPage from '@/components/policy/PolicyDetailPage'

export const Route = createFileRoute('/_authenticated/policies/$policyId')({
  component: PolicyDetailPage,
  validateSearch: (search: Record<string, unknown>) => ({
    companyId: Number(search.companyId) || undefined,
  }),
})
