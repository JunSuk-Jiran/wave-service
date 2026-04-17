import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { searchCompanyUsers } from '@/services/userService'
import useServerList from '@/hooks/useServerList'
import CompanySearchBar from './CompanySearchBar'
import SortableHeader from './SortableHeader'
import Pagination from './Pagination'
import type { User } from '@/types/user'

interface Props {
  companyId: number
}

const SKELETON_ROWS = 8
const COLUMN_COUNT = 4

const CompanyUsersTab = ({ companyId }: Props) => {
  const { t } = useTranslation()

  const fetchFn = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      searchCompanyUsers(companyId, params, signal),
    [companyId],
  )

  const {
    data,
    total,
    lastPage,
    loading,
    page,
    perPage,
    search,
    searchField,
    sort,
    setPage,
    setSearch,
    setSearchField,
    setPerPage,
    toggleSort,
  } = useServerList<User>({
    fetchFn,
    defaultSearchField: 'account',
    defaultSort: { column: 'name', direction: 'asc' },
  })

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
      {/* Search */}
      <CompanySearchBar
        value={search}
        onChange={setSearch}
        placeholder={t('user-search-placeholder')}
        searchField={searchField}
        onSearchFieldChange={setSearchField}
        searchFieldOptions={[
          { value: 'account', label: t('user-account') },
          { value: 'email', label: t('user-email') },
        ]}
      />

      {/* Table */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
          <p className="text-sm text-slate-500">{t('no-search-results')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] table-fixed">
              <colgroup>
                <col className="w-[25%]" />
                <col className="w-[25%]" />
                <col className="w-[30%]" />
                <col className="w-[20%]" />
              </colgroup>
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
                </tr>
              </thead>
              <tbody>
                {data.map((user, index) => (
                  <tr
                    key={user.id}
                    className={cn(
                      'border-b border-slate-50 transition-colors hover:bg-primary-50/30',
                      index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20',
                    )}
                  >
                    <td
                      className="truncate px-4 py-3 text-sm font-medium text-slate-900"
                      title={user.name}
                    >
                      {user.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-sm text-slate-600">
                      {user.account ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">{user.email ?? '-'}</td>
                    <td className="px-4 py-3 font-mono text-sm text-slate-500">
                      {user.sync_id ?? '-'}
                    </td>
                  </tr>
                ))}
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
