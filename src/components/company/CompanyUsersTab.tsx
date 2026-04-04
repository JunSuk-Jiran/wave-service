import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { searchCompanyUsers } from '@/services/userService'
import useServerList from '@/hooks/useServerList'
import CompanySearchBar from './CompanySearchBar'
import SortableHeader from './SortableHeader'
import Pagination from './Pagination'
import type { User, WorkingStatus } from '@/types/user'

interface Props {
  companyId: number
}

const SKELETON_ROWS = 8
const COLUMN_COUNT = 5

const STATUS_CONFIG: Record<WorkingStatus, { label: string; color: string }> = {
  Online: { label: 'status-online', color: 'bg-emerald-500' },
  Task: { label: 'status-task', color: 'bg-amber-500' },
  Conference: { label: 'status-conference', color: 'bg-blue-500' },
  Outside: { label: 'status-outside', color: 'bg-violet-500' },
  Leave: { label: 'status-leave', color: 'bg-slate-400' },
  Home: { label: 'status-home', color: 'bg-teal-500' },
}

const CompanyUsersTab = ({ companyId }: Props) => {
  const { t } = useTranslation()

  const fetchFn = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      searchCompanyUsers(companyId, params, signal),
    [companyId],
  )

  const [workingStatus, setWorkingStatusState] = useState('')
  const filters = useMemo(() => ({ working_status: workingStatus }), [workingStatus])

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
  } = useServerList<User>({ fetchFn, filters })

  const setWorkingStatus = useCallback((value: string) => {
    setWorkingStatusState(value === 'all' ? '' : value)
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
          placeholder={t('user-search-placeholder')}
        />
        <Select value={workingStatus || 'all'} onValueChange={setWorkingStatus}>
          <SelectTrigger className="h-9 w-[160px] text-sm">
            <SelectValue placeholder={t('filter-working-status')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="text-sm">
              {t('filter-all')}
            </SelectItem>
            {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
              <SelectItem key={key} value={key} className="text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <span className={cn('h-2 w-2 shrink-0 rounded-full', cfg.color)} />
                  {t(cfg.label)}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
          <p className="text-sm text-slate-500">{t('no-search-results')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <SortableHeader
                    label={t('user-name')}
                    column="id"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('user-account')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('user-email')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('user-sync-id')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('user-working-status')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((user, index) => {
                  const statusCfg = user.working_status ? STATUS_CONFIG[user.working_status] : null
                  return (
                    <tr
                      key={user.id}
                      className={cn(
                        'border-b border-slate-50 transition-colors hover:bg-primary-50/30',
                        index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20',
                      )}
                    >
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">{user.name}</td>
                      <td className="px-4 py-3 font-mono text-sm text-slate-600">
                        {user.account ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600">{user.email ?? '-'}</td>
                      <td className="px-4 py-3 font-mono text-sm text-slate-500">
                        {user.sync_id ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        {statusCfg ? (
                          <span className="inline-flex items-center gap-1.5 text-sm">
                            <span
                              className={cn('h-2 w-2 shrink-0 rounded-full', statusCfg.color)}
                            />
                            <span className="text-slate-700">{t(statusCfg.label)}</span>
                          </span>
                        ) : (
                          <span className="text-sm text-slate-400">
                            {user.working_status ?? '-'}
                          </span>
                        )}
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

export default CompanyUsersTab
