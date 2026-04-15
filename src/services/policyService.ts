import apiClient from '@/lib/apiClient'
import type { PolicyDetail, PolicySummary } from '@/types/policy'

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

export async function getPolicyDetail(id: string, signal?: AbortSignal): Promise<PolicyDetail> {
  const { data } = await apiClient.get<PolicyDetail>(
    `/api/service/policies/${encodeURIComponent(id)}`,
    { signal },
  )
  return data
}
