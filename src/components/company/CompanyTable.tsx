import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Users, Building2, Monitor, ShieldCheck, Server } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import ServerInfoModal from '@/components/shared/ServerInfoModal'
import SortableHeader from './SortableHeader'
import type { Company } from '@/types/company'
import type { Server as ServerType } from '@/types/server'
import type { SortState } from '@/types/common'

interface Props {
  companies: Company[]
  loading: boolean
  sort: SortState | null
  onSort: (column: string) => void
}

const SKELETON_ROWS = 8
const COLUMN_COUNT = 7

const CompanyTable = ({ companies, loading, sort, onSort }: Props) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [serverModal, setServerModal] = useState<{
    open: boolean
    servers: ServerType[]
  }>({ open: false, servers: [] })

  if (loading) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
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

  if (!companies || companies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-16">
        <div className="mb-3 rounded-full bg-slate-100 p-3">
          <Monitor className="h-6 w-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500">{t('no-search-results')}</p>
      </div>
    )
  }

  return (
    <TooltipProvider delayDuration={300}>
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <SortableHeader
                  label={t('company-name')}
                  column="name"
                  sort={sort}
                  onSort={onSort}
                />
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  CIN
                </th>
                <SortableHeader
                  label={t('company-users')}
                  column="users_count"
                  sort={sort}
                  onSort={onSort}
                  align="right"
                />
                <SortableHeader
                  label={t('company-departments')}
                  column="departments_count"
                  sort={sort}
                  onSort={onSort}
                  align="right"
                />
                <SortableHeader
                  label={t('company-managers')}
                  column="managers_count"
                  sort={sort}
                  onSort={onSort}
                  align="right"
                />
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('company-agents')}
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t('server-info-button')}
                </th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company, index) => (
                <tr
                  key={company.id}
                  onClick={() =>
                    navigate({
                      to: '/companies/$companyId',
                      params: { companyId: String(company.id) },
                      search: { tab: undefined },
                    })
                  }
                  className={cn(
                    'border-b border-slate-50 transition-colors hover:bg-primary-50/30 cursor-pointer',
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-50/20',
                  )}
                >
                  <td className="px-4 py-3">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="block max-w-[200px] truncate text-sm font-medium text-slate-900">
                          {company.name}
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>{company.name}</TooltipContent>
                    </Tooltip>
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-slate-500">{company.cin ?? '-'}</span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {company.users_count.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {company.departments_count.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                      <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
                      {company.managers_count.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                      <Monitor className="h-3.5 w-3.5 text-slate-400" />
                      {company.agents_count.toLocaleString()}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation()
                        setServerModal({ open: true, servers: company.servers ?? [] })
                      }}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      <Server className="h-3 w-3" />
                      {(company.servers ?? []).length}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ServerInfoModal
        servers={serverModal.servers}
        open={serverModal.open}
        onOpenChange={(open) => setServerModal((prev) => ({ ...prev, open }))}
      />
    </TooltipProvider>
  )
}

export default CompanyTable
