import apiClient from '@/lib/apiClient'
import type { User } from '@/types/user'
import type { LaravelPaginatedResponse } from '@/types/common'

interface SearchResult {
  data: User[]
  total: number
  lastPage: number
}

export async function searchCompanyUsers(
  companyId: number,
  params: Record<string, unknown> = {},
  signal?: AbortSignal,
): Promise<SearchResult> {
  const { data } = await apiClient.get<LaravelPaginatedResponse<User>>(
    `/api/root/search/companies/${companyId}/users`,
    { params, signal },
  )
  return {
    data: data.data,
    total: data.total,
    lastPage: data.last_page,
  }
}
