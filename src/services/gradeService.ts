import apiClient from '@/lib/apiClient'
import type { Grade } from '@/types/grade'

export async function getGrades(signal?: AbortSignal): Promise<Grade[]> {
  const { data } = await apiClient.get<Grade[]>('/api/service/grades', { signal })
  return data
}
