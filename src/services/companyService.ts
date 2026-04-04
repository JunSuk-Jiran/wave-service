import apiClient from '@/lib/apiClient'
import type { Company } from '@/types/company'
import type { LaravelPaginatedResponse } from '@/types/common'

interface SearchResult {
  data: Company[]
  total: number
  lastPage: number
}

export async function searchCompanies(
  params: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<SearchResult> {
  const { data } = await apiClient.get<LaravelPaginatedResponse<Company>>(
    '/api/root/search/companies',
    { params, signal },
  )
  return {
    data: data.data,
    total: data.total,
    lastPage: data.last_page,
  }
}
