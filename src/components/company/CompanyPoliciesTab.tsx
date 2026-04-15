import { useState, useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Shield } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { getPolicies } from '@/services/policyService'
import PolicyCard from '@/components/policy/PolicyCard'
import type { PolicySummary } from '@/types/policy'

interface Props {
  companyId: number
}

const CompanyPoliciesTab = ({ companyId }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const [policies, setPolicies] = useState<PolicySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [prevCompanyId, setPrevCompanyId] = useState(companyId)

  if (prevCompanyId !== companyId) {
    setPrevCompanyId(companyId)
    setLoading(true)
    setError(false)
  }

  useEffect(() => {
    const controller = new AbortController()

    getPolicies({ company_id: companyId }, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setPolicies(data)
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setError(true)
        setPolicies([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [companyId])

  if (loading) {
    return (
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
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

  if (error) {
    return (
      <div className="mt-3 flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50/50 py-12">
        <Shield className="mb-3 h-6 w-6 text-red-300" />
        <p className="text-sm text-red-600">{t('policy-load-error')}</p>
      </div>
    )
  }

  if (policies.length === 0) {
    return (
      <div className="mt-3 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
        <Shield className="mb-3 h-6 w-6 text-slate-300" />
        <p className="text-sm text-slate-500">{t('policy-no-policies')}</p>
      </div>
    )
  }

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {policies.map((policy) => (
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
  )
}

export default CompanyPoliciesTab
