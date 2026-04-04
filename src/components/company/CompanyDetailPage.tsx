import { useState, useEffect, useMemo } from 'react'
import { useParams, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useAtomValue } from 'jotai'
import { format } from 'date-fns'
import { Building2, ChevronRight, Users, Monitor, ShieldCheck, Layers, Loader2 } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { companiesAtom } from '@/atoms/company'
import { searchCompanies } from '@/services/companyService'
import CompanyUsersTab from './CompanyUsersTab'
import CompanyAgentsTab from './CompanyAgentsTab'
import type { Company } from '@/types/company'

const CompanyDetailPage = () => {
  const { companyId } = useParams({ from: '/_authenticated/companies/$companyId' })
  const { t } = useTranslation()

  const companies = useAtomValue(companiesAtom)
  const cachedCompany = useMemo(
    () => companies.find((c) => c.id === Number(companyId)) ?? null,
    [companies, companyId],
  )

  const needsFetch = !cachedCompany
  const [fetchState, setFetchState] = useState<{
    company: Company | null
    loading: boolean
    error: boolean
  }>({ company: null, loading: needsFetch, error: false })

  useEffect(() => {
    if (!needsFetch) return

    const controller = new AbortController()

    searchCompanies({ search: companyId, per_page: 1 }, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        const found = result.data.find((c) => c.id === Number(companyId)) ?? null
        setFetchState({ company: found, loading: false, error: !found })
      })
      .catch((error) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        if (!controller.signal.aborted) {
          setFetchState({ company: null, loading: false, error: true })
        }
      })

    return () => {
      controller.abort()
    }
  }, [needsFetch, companyId])

  const company = cachedCompany ?? fetchState.company

  if (fetchState.loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary-400" />
        <p className="text-sm text-slate-500">{t('loading')}</p>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Building2 className="mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">
          {fetchState.error ? t('company-not-found') : t('loading')}
        </p>
        <Link
          to="/companies"
          className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700"
        >
          {t('back-to-list')}
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link to="/companies" className="hover:text-slate-700 transition-colors">
          {t('company-list')}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-slate-900">{company.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
          <Building2 className="h-5 w-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-lg font-semibold text-slate-900">{company.name}</h1>
          <p className="font-mono text-xs text-slate-500">{company.cin ?? '-'}</p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          icon={<Users className="h-4 w-4 text-blue-500" />}
          label={t('company-users')}
          value={company.users_count.toLocaleString()}
        />
        <SummaryCard
          icon={<Layers className="h-4 w-4 text-violet-500" />}
          label={t('company-departments')}
          value={company.departments_count.toLocaleString()}
        />
        <SummaryCard
          icon={<ShieldCheck className="h-4 w-4 text-amber-500" />}
          label={t('company-managers')}
          value={company.managers_count.toLocaleString()}
        />
        <SummaryCard
          icon={<Monitor className="h-4 w-4 text-emerald-500" />}
          label={t('company-agents')}
          value={company.agents_count.toLocaleString()}
        />
      </div>

      {/* Info Row */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-slate-500">{t('company-sync-id')}</dt>
            <dd className="mt-0.5 font-medium text-slate-900">{company.sync_id ?? '-'}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t('company-last-login')}</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {company.last_login_at
                ? format(new Date(company.last_login_at), 'yyyy-MM-dd HH:mm')
                : '-'}
            </dd>
          </div>
        </dl>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">
            {t('company-users')} ({company.users_count})
          </TabsTrigger>
          <TabsTrigger value="agents">
            {t('company-agents')} ({company.agents_count})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users" forceMount className="data-[state=inactive]:hidden">
          <CompanyUsersTab companyId={company.id} />
        </TabsContent>

        <TabsContent value="agents" forceMount className="data-[state=inactive]:hidden">
          <CompanyAgentsTab companyId={company.id} />
        </TabsContent>
      </Tabs>
    </div>
  )
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-lg font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  )
}

export default CompanyDetailPage
