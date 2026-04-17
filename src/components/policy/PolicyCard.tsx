import { useTranslation } from 'react-i18next'
import { Star } from 'lucide-react'
import { cn, safeColor } from '@/lib/utils'
import type { PolicySummary } from '@/types/policy'

interface Props {
  policy: PolicySummary
  onClick?: () => void
}

const PolicyCard = ({ policy, onClick }: Props) => {
  const { t } = useTranslation()
  const color = safeColor(policy.color)

  return (
    <div
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') onClick()
            }
          : undefined
      }
      className={cn(
        'group relative flex w-full items-start gap-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-all duration-200',
        onClick &&
          'hover:border-primary-200 hover:shadow-md hover:shadow-primary-100/50 cursor-pointer',
        onClick &&
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2',
      )}
    >
      {/* Color indicator */}
      <div className="mt-0.5 h-8 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: color }} />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {/* Name + default badge */}
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-semibold text-slate-900">
            {policy.name ?? '-'}
          </span>
          {policy.default && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-1.5 py-px text-[10px] font-semibold text-amber-600 ring-1 ring-amber-200/60">
              <Star className="h-2.5 w-2.5" />
              {t('policy-default')}
            </span>
          )}
        </div>

        {/* Type badge */}
        {policy.type && (
          <span
            className="inline-flex w-fit items-center rounded-md px-1.5 py-px text-[11px] font-medium"
            style={{
              backgroundColor: `${color}14`,
              color: color,
            }}
          >
            {policy.type}
          </span>
        )}
      </div>
    </div>
  )
}

export default PolicyCard
