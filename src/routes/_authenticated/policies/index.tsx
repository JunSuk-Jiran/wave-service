import { createFileRoute } from '@tanstack/react-router'
import PolicyListPage from '@/components/policy/PolicyListPage'

export const Route = createFileRoute('/_authenticated/policies/')({
  component: PolicyListPage,
})
