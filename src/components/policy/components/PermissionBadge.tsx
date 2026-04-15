import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

function PermissionBadge({ allowed }: { allowed?: boolean }) {
  const { t } = useTranslation()
  if (allowed === undefined) return null
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
        allowed
          ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60'
          : 'bg-red-50 text-red-500 ring-1 ring-red-200/60',
      )}
    >
      {allowed ? t('policy-allowed') : t('policy-blocked')}
    </span>
  )
}

export default PermissionBadge
