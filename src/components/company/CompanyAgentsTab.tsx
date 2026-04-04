import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { Monitor, Smartphone, Laptop, Globe, ScreenShare } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { searchCompanyAgents } from '@/services/agentService'
import useServerList from '@/hooks/useServerList'
import CompanySearchBar from './CompanySearchBar'
import SortableHeader from './SortableHeader'
import Pagination from './Pagination'
import type { Agent, AgentType } from '@/types/agent'

interface Props {
  companyId: number
}

const SKELETON_ROWS = 8
const COLUMN_COUNT = 6

const TYPE_CONFIG: Record<AgentType, { icon: typeof Monitor; label: string; color: string }> = {
  windows: { icon: Monitor, label: 'Windows', color: 'text-blue-600 bg-blue-50' },
  macos: { icon: Laptop, label: 'macOS', color: 'text-slate-700 bg-slate-100' },
  aos: { icon: Smartphone, label: 'Android', color: 'text-emerald-600 bg-emerald-50' },
  ios: { icon: Smartphone, label: 'iOS', color: 'text-violet-600 bg-violet-50' },
  browser: { icon: Globe, label: 'Browser', color: 'text-orange-600 bg-orange-50' },
  cp_windows: { icon: ScreenShare, label: 'CP Windows', color: 'text-sky-600 bg-sky-50' },
  cp_macos: { icon: ScreenShare, label: 'CP macOS', color: 'text-pink-600 bg-pink-50' },
}

const AGENT_TYPE_OPTIONS: AgentType[] = [
  'aos',
  'ios',
  'windows',
  'macos',
  'browser',
  'cp_windows',
  'cp_macos',
]

const CompanyAgentsTab = ({ companyId }: Props) => {
  const { t } = useTranslation()

  const fetchFn = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      searchCompanyAgents(companyId, params, signal),
    [companyId],
  )

  const [typeFilter, setTypeFilter] = useState('')
  const filters = useMemo(() => ({ type: typeFilter }), [typeFilter])

  const {
    data,
    total,
    lastPage,
    loading,
    page,
    perPage,
    search,
    sort,
    setPage,
    setSearch,
    setPerPage,
    toggleSort,
  } = useServerList<Agent>({ fetchFn, filters })

  const setType = useCallback((value: string) => {
    setTypeFilter(value === 'all' ? '' : value)
  }, [])

  if (loading && data.length === 0) {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              {Array.from({ length: COLUMN_COUNT }).map((_, i) => (
                <th key={i} className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
              <tr key={i} className="border-b border-slate-50">
                {Array.from({ length: COLUMN_COUNT }).map((_, j) => (
                  <td key={j} className="px-4 py-3">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-3">
      {/* Search + Filter */}
      <div className="flex flex-wrap items-center gap-3">
        <CompanySearchBar
          value={search}
          onChange={setSearch}
          placeholder={t('agent-search-placeholder')}
        />
        <Select value={typeFilter || 'all'} onValueChange={setType}>
          <SelectTrigger className="h-9 w-[160px] text-sm">
            <SelectValue placeholder={t('filter-agent-type')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-sm">
              {t('filter-all')}
            </SelectItem>
            {AGENT_TYPE_OPTIONS.map((type) => {
              const cfg = TYPE_CONFIG[type]
              const Icon = cfg.icon
              return (
                <SelectItem key={type} value={type} className="text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <Icon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Monitor className="mb-3 h-6 w-6 text-slate-300" />
          <p className="text-sm text-slate-500">{t('no-search-results')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-user')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-type')}
                  </th>
                  <SortableHeader
                    label={t('agent-os')}
                    column="os"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-ip')}
                  </th>
                  <SortableHeader
                    label={t('agent-version')}
                    column="client_version"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <SortableHeader
                    label={t('agent-last-auth')}
                    column="authentication_at"
                    sort={sort}
                    onSort={toggleSort}
                  />
                </tr>
              </thead>
              <tbody>
                {data.map((agent, index) => {
                  const typeCfg = agent.type ? TYPE_CONFIG[agent.type] : null
                  const TypeIcon = typeCfg?.icon ?? Monitor
                  return (
                    <tr
                      key={agent._id}
                      className={cn(
                        'border-b border-slate-50 transition-colors hover:bg-primary-50/30',
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20',
                      )}
                    >
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {agent.user?.name ?? agent.name ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
                            typeCfg?.color ?? 'text-slate-600 bg-slate-100',
                          )}
                        >
                          <TypeIcon className="h-3 w-3" />
                          {typeCfg?.label ?? agent.type ?? '-'}
                        </span>
                      </td>
                      <td
                        className="max-w-[200px] truncate px-4 py-3 text-xs text-slate-600"
                        title={agent.os ?? ''}
                      >
                        {agent.os ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono text-xs text-slate-700">
                          {agent.private_ip ?? '-'}
                        </div>
                        <div className="font-mono text-xs text-slate-400">
                          {agent.public_ip ?? '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {agent.client_version ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">
                        {agent.authentication_at
                          ? format(new Date(agent.authentication_at), 'yyyy-MM-dd HH:mm')
                          : '-'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={lastPage}
        total={total}
        perPage={perPage}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />
    </div>
  )
}

export default CompanyAgentsTab
