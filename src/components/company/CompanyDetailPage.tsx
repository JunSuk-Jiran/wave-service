import { useState, useEffect, useMemo } from 'react'
import { useParams, useSearch, useNavigate, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useAtom, useAtomValue } from 'jotai'
import { Building2, ChevronRight, Users, Monitor, ShieldCheck, Layers } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Skeleton } from '@/components/ui/skeleton'
import { companiesAtom, selectedCompanyAtom } from '@/atoms/company'
import { getCompany } from '@/services/companyService'
import { useGrades } from '@/components/grade/hooks/useGrades'
import CompanyUsersTab from './CompanyUsersTab'
import CompanyAgentsTab from './CompanyAgentsTab'
import CompanyStatsTab from './CompanyStatsTab'
import CompanyPoliciesTab from './CompanyPoliciesTab'
import GradePopover from '@/components/grade/GradePopover'
import type { Company } from '@/types/company'

const CompanyDetailPage = () => {
  const { companyId } = useParams({
    from: '/_authenticated/companies/$companyId',
  })
  const { tab } = useSearch({ from: '/_authenticated/companies/$companyId' }) as { tab?: string }
  const navigate = useNavigate()
  const { t } = useTranslation()
  const numericId = Number(companyId)

  const setTab = (value: string) => {
    navigate({
      search: (prev: Record<string, unknown>) => ({
        ...prev,
        tab: value === 'users' ? undefined : value,
      }),
      replace: true,
    } as Parameters<typeof navigate>[0])
  }

  const companies = useAtomValue(companiesAtom)
  const [selectedCompany, setSelectedCompany] = useAtom(selectedCompanyAtom)
  const { gradeMap } = useGrades()

  /* 리스트 캐시에서 기본 정보 찾기 */
  const cachedCompany = useMemo(
    () => companies.find((c) => c.id === numericId) ?? null,
    [companies, numericId],
  )

  /* 상세 API 호출 상태 */
  const [error, setError] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    setError(false)

    getCompany(numericId, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted) return
        setSelectedCompany(detail)
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!controller.signal.aborted) {
          setError(true)
        }
      })

    return () => {
      controller.abort()
    }
  }, [numericId, setSelectedCompany])

  /* 방문한 탭 추적 — 한번 마운트된 탭은 숨김 처리로 유지 */
  const activeTab = tab ?? 'users'
  const [visitedTabs, setVisitedTabs] = useState<Set<string>>(() => new Set([activeTab]))

  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev
      return new Set([...prev, activeTab])
    })
  }, [activeTab])

  /* 회사 변경 시 방문 탭 리셋 */
  useEffect(() => {
    setVisitedTabs(new Set([activeTab]))
  }, [numericId]) // eslint-disable-line react-hooks/exhaustive-deps

  /* 이전 선택과 다른 회사면 캐시 무시 */
  const detail = selectedCompany?.id === numericId ? selectedCompany : null
  const base: Company | null = detail ?? cachedCompany
  const hasBase = !!base
  const hasDetail = !!detail

  /* 에러 + 기본 정보도 없으면 not found */
  if (error && !hasBase) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Building2 className="mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">{t('company-not-found')}</p>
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
        <Link to="/companies" className="transition-colors hover:text-slate-700">
          {t('company-list')}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {hasBase ? (
          <span className="font-medium text-slate-900">{base.name}</span>
        ) : (
          <Skeleton className="h-4 w-32" />
        )}
      </nav>

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-50">
          <Building2 className="h-5 w-5 text-primary-600" />
        </div>
        <div className="space-y-1">
          {hasBase ? (
            <h1 className="text-lg font-semibold text-slate-900">{base.name}</h1>
          ) : (
            <Skeleton className="h-6 w-48" />
          )}
          {hasBase ? (
            <p className="font-mono text-xs text-slate-500">
              {base.cin ?? '-'}
              {base.sync_id ? (
                <>
                  <span className="mx-1.5">&middot;</span>
                  Sync ID: {base.sync_id}
                </>
              ) : null}
            </p>
          ) : (
            <Skeleton className="h-3.5 w-36" />
          )}
        </div>
      </div>

      {/* Detail Badges */}
      <div className="flex flex-wrap items-center gap-2">
        {hasDetail ? (
          <>
            <DetailBadge
              label={t('company-corporation')}
              value={detail.corporation ? t('corporation-yes') : t('corporation-no')}
            />
            <GradePopover
              grade={gradeMap.get(detail.grade)}
              gradeName={detail.grade}
              label={t('company-grade')}
            />
            <DetailBadge label={t('company-bill-type')} value={detail.bill_type} />
          </>
        ) : (
          <>
            <Skeleton className="h-6 w-20 rounded-full" />
            <Skeleton className="h-6 w-44 rounded-full" />
            <Skeleton className="h-6 w-28 rounded-full" />
          </>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard
          icon={<Users className="h-4 w-4 text-blue-500" />}
          label={t('company-users')}
          value={hasBase ? base.users_count.toLocaleString() : null}
        />
        <SummaryCard
          icon={<Layers className="h-4 w-4 text-violet-500" />}
          label={t('company-departments')}
          value={hasBase ? base.departments_count.toLocaleString() : null}
        />
        <SummaryCard
          icon={<ShieldCheck className="h-4 w-4 text-amber-500" />}
          label={t('company-managers')}
          value={hasBase ? base.managers_count.toLocaleString() : null}
        />
        <SummaryCard
          icon={<Monitor className="h-4 w-4 text-emerald-500" />}
          label={t('company-agents')}
          value={hasBase ? base.agents_count.toLocaleString() : null}
        />
      </div>

      {/* Tabs — 방문한 탭은 forceMount + data-[state=inactive]:hidden 으로 상태 유지 */}
      {/* 단, 차트(Recharts ResponsiveContainer)가 있는 통계 탭은 display:none 시
          사이즈 측정 불가하므로 visibility:hidden + h-0 overflow-hidden 사용 */}
      <Tabs value={activeTab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="users">
            {t('company-users')} {hasBase ? `(${base.users_count})` : ''}
          </TabsTrigger>
          <TabsTrigger value="agents">
            {t('company-agents')} {hasBase ? `(${base.agents_count})` : ''}
          </TabsTrigger>
          <TabsTrigger value="statistics">{t('statistics-tab')}</TabsTrigger>
          <TabsTrigger value="policies">{t('policy-tab')}</TabsTrigger>
        </TabsList>

        {visitedTabs.has('users') && (
          <TabsContent value="users" forceMount className="data-[state=inactive]:hidden">
            <CompanyUsersTab companyId={numericId} />
          </TabsContent>
        )}

        {visitedTabs.has('agents') && (
          <TabsContent value="agents" forceMount className="data-[state=inactive]:hidden">
            <CompanyAgentsTab companyId={numericId} />
          </TabsContent>
        )}

        {visitedTabs.has('statistics') && (
          <TabsContent
            value="statistics"
            forceMount
            className="data-[state=inactive]:invisible data-[state=inactive]:h-0 data-[state=inactive]:overflow-hidden"
          >
            <CompanyStatsTab companyId={numericId} />
          </TabsContent>
        )}

        {visitedTabs.has('policies') && (
          <TabsContent value="policies" forceMount className="data-[state=inactive]:hidden">
            <CompanyPoliciesTab companyId={numericId} />
          </TabsContent>
        )}
      </Tabs>
    </div>
  )
}

function DetailBadge({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <span className="text-slate-400">{label}</span>
      {value}
    </span>
  )
}

function SummaryCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | null
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50">
        {icon}
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        {value !== null ? (
          <p className="text-lg font-semibold text-slate-900">{value}</p>
        ) : (
          <Skeleton className="mt-1 h-6 w-12" />
        )}
      </div>
    </div>
  )
}

export default CompanyDetailPage
