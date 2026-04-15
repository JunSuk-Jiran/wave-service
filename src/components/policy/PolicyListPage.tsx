import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Shield, Search, Building2, X, AlertCircle } from 'lucide-react'
import PolicyCard from '@/components/policy/PolicyCard'
import useDebounce from '@/hooks/useDebounce'
import { getPolicies } from '@/services/policyService'
import { Skeleton } from '@/components/ui/skeleton'
import type { PolicySummary } from '@/types/policy'

const PolicyListPage = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [policies, setPolicies] = useState<PolicySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)

  /* Fetch all policies */
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(false)

    getPolicies({}, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setPolicies(data)
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  /* Filter + search, then group by company_id */
  const grouped = useMemo(() => {
    let result = policies

    if (debouncedSearch.trim()) {
      const q = debouncedSearch.toLowerCase().trim()
      result = result.filter((p) => {
        const name = p.name?.toLowerCase() ?? ''
        const idStr = String(p.company_id ?? '')
        return name.includes(q) || idStr.includes(q)
      })
    }

    const map = new Map<number, PolicySummary[]>()
    for (const p of result) {
      if (p.company_id === null) continue
      const arr = map.get(p.company_id) ?? []
      arr.push(p)
      map.set(p.company_id, arr)
    }

    return Array.from(map.entries())
      .map(([id, items]) => ({ companyId: id, policies: items }))
      .sort((a, b) => a.companyId - b.companyId)
  }, [policies, debouncedSearch])

  const totalPolicyCount = grouped.reduce((sum, g) => sum + g.policies.length, 0)

  const hasActiveFilters = search.trim().length > 0

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 shadow-sm">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">{t('policy-list')}</h1>
            <p className="text-xs text-slate-500">{t('policy-list-desc')}</p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search */}
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('policy-search-placeholder')}
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-8 text-sm text-slate-700 outline-none transition-colors placeholder:text-slate-400 focus:border-primary-300 focus:ring-2 focus:ring-primary-100"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-300 transition-colors hover:text-slate-500 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Clear filters */}
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => setSearch('')}
            className="flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 cursor-pointer"
          >
            <X className="h-3 w-3" />
            {t('reset')}
          </button>
        )}
      </div>

      {/* Result count */}
      {!loading && !error && (
        <p className="text-xs text-slate-400">
          {t('policy-count', { count: totalPolicyCount })}
          {' · '}
          {t('policy-company-count', { count: grouped.length })}
        </p>
      )}

      {/* Content */}
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={t('policy-load-all-error')} />
      ) : grouped.length === 0 ? (
        <EmptyState message={hasActiveFilters ? t('policy-no-results') : t('policy-no-policies')} />
      ) : (
        <div className="space-y-10">
          {grouped.map(({ companyId, policies: companyPolicies }) => (
            <section key={companyId}>
              <div className="mb-4 flex items-center gap-2.5 border-b border-slate-200 pb-3">
                <Building2 className="h-4 w-4 text-slate-500" />
                <h3 className="text-sm font-bold text-slate-800">
                  {t('policy-company-header', { id: companyId })}
                </h3>
                <span className="text-xs text-slate-400">
                  {t('policy-company-policy-count', { count: companyPolicies.length })}
                </span>
              </div>
              <div
                className="grid gap-3"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}
              >
                {companyPolicies.map((policy) => (
                  <PolicyCard
                    key={policy.id}
                    policy={policy}
                    onClick={() =>
                      navigate({
                        to: '/policies/$policyId',
                        params: { policyId: policy.id },
                        search: { companyId },
                      })
                    }
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

/* ─── States ─── */

function LoadingSkeleton() {
  return (
    <div
      className="grid gap-3"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}
    >
      {Array.from({ length: 9 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-10 w-1.5 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-16">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <Shield className="h-6 w-6 text-slate-400" />
      </div>
      <p className="mt-3 text-sm text-slate-500">{message}</p>
    </div>
  )
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 py-16">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
        <AlertCircle className="h-6 w-6 text-red-400" />
      </div>
      <p className="mt-3 text-sm text-red-600">{message}</p>
    </div>
  )
}

export default PolicyListPage
