import { useCallback, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSetAtom } from 'jotai'
import { Building2 } from 'lucide-react'
import { companiesAtom } from '@/atoms/company'
import { searchCompanies } from '@/services/companyService'
import useServerList from '@/hooks/useServerList'
import CompanySearchBar from './CompanySearchBar'
import CompanyTable from './CompanyTable'
import Pagination from './Pagination'
import type { Company } from '@/types/company'

const CompanyListPage = () => {
  const { t } = useTranslation()
  const setCompaniesCache = useSetAtom(companiesAtom)

  const fetchFn = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) => searchCompanies(params, signal),
    [],
  )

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
  } = useServerList<Company>({ fetchFn, defaultSort: { column: 'name', direction: 'asc' } })

  useEffect(() => {
    if (data.length > 0) {
      setCompaniesCache(data)
    }
  }, [data, setCompaniesCache])

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50">
          <Building2 className="h-5 w-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{t('company-list')}</h1>
          <p className="text-xs text-slate-500">{t('company-list-desc')}</p>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <CompanySearchBar
          value={search}
          onChange={setSearch}
          placeholder={t('company-search-placeholder')}
        />
      </div>

      {/* Table */}
      <CompanyTable companies={data} loading={loading} sort={sort} onSort={toggleSort} />

      {/* Pagination */}
      {!loading && (
        <Pagination
          page={page}
          totalPages={lastPage}
          total={total}
          perPage={perPage}
          onPageChange={setPage}
          onPerPageChange={setPerPage}
        />
      )}
    </div>
  )
}

export default CompanyListPage
