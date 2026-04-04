import apiClient from '@/lib/apiClient'
import type { Agent } from '@/types/agent'
import type { LaravelPaginatedResponse } from '@/types/common'

interface SearchResult {
  data: Agent[]
  total: number
  lastPage: number
}

export async function searchCompanyAgents(
  companyId: number,
  params: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<SearchResult> {
  const { data } = await apiClient.get<LaravelPaginatedResponse<Agent>>(
    `/api/root/search/companies/${companyId}/agents`,
    { params, signal },
  )
  return {
    data: data.data,
    total: data.total,
    lastPage: data.last_page,
  }
}
