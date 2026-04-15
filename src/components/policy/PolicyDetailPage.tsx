import { useState, useEffect } from 'react'
import { useParams, useSearch, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { Shield, ChevronRight, Star, Building2, Users, User } from 'lucide-react'
import { cn, safeColor } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { getPolicyDetail } from '@/services/policyService'
import TemplateCard from './components/TemplateCard'
import type { PolicyDetail, PolicyApply } from '@/types/policy'

const APPLY_CONFIG: Record<
  PolicyApply['type'],
  { icon: typeof Building2; label: string; color: string }
> = {
  company: { icon: Building2, label: 'policy-apply-company', color: 'text-blue-600 bg-blue-50' },
  department: {
    icon: Users,
    label: 'policy-apply-department',
    color: 'text-amber-600 bg-amber-50',
  },
  user: { icon: User, label: 'policy-apply-user', color: 'text-emerald-600 bg-emerald-50' },
}

const PolicyDetailPage = () => {
  const { policyId } = useParams({ from: '/_authenticated/policies/$policyId' })
  const { companyId: fromCompanyId } = useSearch({ from: '/_authenticated/policies/$policyId' })
  const { t } = useTranslation()

  const [detail, setDetail] = useState<PolicyDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [prevPolicyId, setPrevPolicyId] = useState(policyId)

  if (prevPolicyId !== policyId) {
    setPrevPolicyId(policyId)
    setLoading(true)
    setError(false)
  }

  useEffect(() => {
    const controller = new AbortController()

    getPolicyDetail(policyId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setDetail(data)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [policyId])

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-48" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Shield className="mb-3 h-10 w-10 text-slate-300" />
        <p className="text-sm text-slate-500">{t('policy-not-found')}</p>
        {fromCompanyId ? (
          <Link
            to="/companies/$companyId"
            params={{ companyId: String(fromCompanyId) }}
            search={{ tab: 'policies' as const }}
            className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            {t('back-to-list')}
          </Link>
        ) : (
          <Link
            to="/policies"
            className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            {t('back-to-list')}
          </Link>
        )}
      </div>
    )
  }

  const grouped = detail.applies.reduce<Record<PolicyApply['type'], PolicyApply[]>>(
    (acc, apply) => {
      acc[apply.type].push(apply)
      return acc
    },
    { company: [], department: [], user: [] },
  )

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500">
        {fromCompanyId ? (
          <>
            <Link to="/companies" className="transition-colors hover:text-slate-700">
              {t('company-list')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to="/companies/$companyId"
              params={{ companyId: String(fromCompanyId) }}
              search={{ tab: 'policies' as const }}
              className="transition-colors hover:text-slate-700"
            >
              #{fromCompanyId}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-slate-900">{detail.name}</span>
          </>
        ) : (
          <>
            <Link to="/policies" className="transition-colors hover:text-slate-700">
              {t('policy-list')}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-slate-900">{detail.name}</span>
          </>
        )}
      </nav>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${safeColor(detail.color)}20` }}
        >
          <Shield className="h-6 w-6" style={{ color: safeColor(detail.color) }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-semibold text-slate-900">{detail.name}</h1>
            {detail.default && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-600 ring-1 ring-amber-200/60">
                <Star className="h-3 w-3" />
                {t('policy-default')}
              </span>
            )}
          </div>
          {detail.memo && <p className="mt-1 text-sm text-slate-500">{detail.memo}</p>}
          {detail.updated_at && (
            <p className="mt-1 text-xs text-slate-400">
              {format(new Date(detail.updated_at), 'yyyy-MM-dd HH:mm')}
            </p>
          )}
        </div>
      </div>

      {/* Templates */}
      <section className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          {t('policy-templates')}
        </h2>
        {detail.templates.map((tmpl, idx) => (
          <TemplateCard key={tmpl.id ?? idx} template={tmpl} />
        ))}
      </section>

      {/* Applies */}
      {detail.applies.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            {t('policy-applies')}
          </h2>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {(Object.entries(grouped) as [PolicyApply['type'], PolicyApply[]][])
              .filter(([, items]) => items.length > 0)
              .map(([type, items]) => {
                const cfg = APPLY_CONFIG[type]
                const Icon = cfg.icon
                return (
                  <div key={type} className="border-b border-slate-100 last:border-b-0">
                    <div className="flex items-center gap-2 border-b border-slate-50 bg-slate-50/40 px-4 py-2.5">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
                          cfg.color,
                        )}
                      >
                        <Icon className="h-3 w-3" />
                        {t(cfg.label)}
                      </span>
                      <span className="text-xs text-slate-400">({items.length})</span>
                    </div>
                    <div className="divide-y divide-slate-50">
                      {items.map((apply) => (
                        <div
                          key={`${apply.type}-${apply.id}`}
                          className="flex items-center justify-between px-4 py-2.5"
                        >
                          <span className="text-sm text-slate-700">{apply.name}</span>
                          <span className="text-xs text-slate-400">
                            {format(new Date(apply.created_at), 'yyyy-MM-dd')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              })}
          </div>
        </section>
      )}
    </div>
  )
}

export default PolicyDetailPage
