import apiClient from '@/lib/apiClient'
import type { PolicySummary } from '@/types/policy'

export async function getPolicies(
  params: { company_id?: number; user_id?: number },
  signal?: AbortSignal,
): Promise<PolicySummary[]> {
  const { data } = await apiClient.get<PolicySummary[]>('/api/service/policies/', {
    params,
    signal,
  })
  return data
}
