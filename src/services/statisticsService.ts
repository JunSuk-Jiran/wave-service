import apiClient from '@/lib/apiClient'
import type {
  TotalStatistic,
  PeriodStatistic,
  PeriodType,
  RankingsResponse,
  AgentDistribution,
} from '@/types/statistics'

interface PeriodStatisticsParams {
  type: PeriodType
  start_date: string
  end_date: string
  max_row: number
}

interface RankingsParams {
  max_row?: number
}

interface AgentDistributionParams {
  after_date?: string
}

export async function getTotalStatistics(signal?: AbortSignal): Promise<TotalStatistic[]> {
  const { data } = await apiClient.get<{ data: TotalStatistic[] }>(
    '/api/service/statistics/totals',
    { signal },
  )
  return data.data
}

export async function getPeriodStatistics(
  params: PeriodStatisticsParams,
  signal?: AbortSignal,
): Promise<PeriodStatistic[]> {
  const { data } = await apiClient.get<{ data: PeriodStatistic[] }>('/api/service/statistics', {
    params,
    signal,
  })
  return data.data
}

export async function getRankings(
  params?: RankingsParams,
  signal?: AbortSignal,
): Promise<RankingsResponse> {
  const { data } = await apiClient.get<{ data: RankingsResponse }>(
    '/api/service/statistics/totals/rankings',
    { params, signal },
  )
  return data.data
}

export async function getAgentDistributions(
  params?: AgentDistributionParams,
  signal?: AbortSignal,
): Promise<AgentDistribution[]> {
  const { data } = await apiClient.get<{ data: AgentDistribution[] }>(
    '/api/service/statistics/totals/agents',
    { params, signal },
  )
  return data.data
}

export async function getCompanyPeriodStatistics(
  companyId: number,
  params: PeriodStatisticsParams,
  signal?: AbortSignal,
): Promise<PeriodStatistic[]> {
  const { data } = await apiClient.get<{ data: PeriodStatistic[] }>(
    `/api/service/statistics/companies/${companyId}/statistics`,
    { params, signal },
  )
  return data.data
}

export async function getCompanyTotalStatistics(
  companyId: number,
  signal?: AbortSignal,
): Promise<TotalStatistic[]> {
  const { data } = await apiClient.get<{ data: TotalStatistic[] }>(
    `/api/service/statistics/companies/${companyId}/totals`,
    { signal },
  )
  return data.data
}

export async function getCompanyAgentDistributions(
  companyId: number,
  params?: AgentDistributionParams,
  signal?: AbortSignal,
): Promise<AgentDistribution[]> {
  const { data } = await apiClient.get<{ data: AgentDistribution[] }>(
    `/api/service/statistics/companies/${companyId}/totals/agents`,
    { params, signal },
  )
  return data.data
}
