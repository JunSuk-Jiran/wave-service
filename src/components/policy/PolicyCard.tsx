import { useTranslation } from 'react-i18next'
import { Star, ChevronRight } from 'lucide-react'
import { cn, safeColor } from '@/lib/utils'
import type { PolicySummary } from '@/types/policy'

interface Props {
  policy: PolicySummary
  onClick: () => void
}

const PolicyCard = ({ policy, onClick }: Props) => {
  const { t } = useTranslation()

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative flex w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-200',
        'hover:border-primary-200 hover:shadow-md hover:shadow-primary-100/50',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
        'cursor-pointer',
      )}
    >
      {/* Top color accent */}
      <div className="h-1 w-full" style={{ backgroundColor: safeColor(policy.color) }} />

      <div className="flex flex-1 flex-col gap-2.5 p-4">
        {/* Header row */}
        <div className="flex items-center gap-2">
          <span className="truncate text-[15px] font-semibold text-slate-900">
            {policy.name ?? '-'}
          </span>
          {policy.default && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-600 ring-1 ring-amber-200/60">
              <Star className="h-2.5 w-2.5" />
              {t('policy-default')}
            </span>
          )}
          <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
        </div>

        {/* Type badge */}
        {policy.type && (
          <span className="inline-flex w-fit items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {policy.type}
          </span>
        )}
      </div>
    </button>
  )
}

export default PolicyCard
