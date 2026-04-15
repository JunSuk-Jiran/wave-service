import { useTranslation } from 'react-i18next'
import { Monitor, Smartphone, Globe, ScreenShare } from 'lucide-react'
import { cn } from '@/lib/utils'
import PermissionBadge from './PermissionBadge'
import type { FileSecurityConstraint } from '@/types/policy'

function FileSecurityBody({ constraint }: { constraint?: FileSecurityConstraint }) {
  const { t } = useTranslation()

  const sections = [
    {
      label: t('policy-constraint-save'),
      data: constraint?.save,
    },
    {
      label: t('policy-constraint-preview'),
      data: constraint?.preview,
    },
  ]

  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <div key={section.label} className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {section.label}
          </h4>
          <div className="grid grid-cols-3 gap-3">
            {[
              { key: 'pc', icon: Monitor, label: t('policy-constraint-pc') },
              { key: 'mobile', icon: Smartphone, label: t('policy-constraint-mobile') },
              { key: 'browser', icon: Globe, label: t('policy-constraint-browser') },
            ].map((d) => {
              const DeviceIcon = d.icon
              const allowed = section.data?.[d.key as keyof typeof section.data]
              return (
                <div
                  key={d.key}
                  className={cn(
                    'flex flex-col items-center gap-2 rounded-lg border p-3 transition-colors',
                    allowed ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50',
                  )}
                >
                  <DeviceIcon
                    className={cn('h-5 w-5', allowed ? 'text-emerald-600' : 'text-red-500')}
                  />
                  <span className="text-xs font-medium text-slate-700">{d.label}</span>
                  <PermissionBadge allowed={allowed} />
                </div>
              )
            })}
          </div>
        </div>
      ))}

      {/* Remote control transfer */}
      {constraint?.remote_control && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t('policy-constraint-remote-transfer')}
          </h4>
          <div className="inline-flex items-center gap-2 rounded-lg border p-3">
            <ScreenShare
              className={cn(
                'h-5 w-5',
                constraint.remote_control.transfer ? 'text-emerald-600' : 'text-red-500',
              )}
            />
            <PermissionBadge allowed={constraint.remote_control.transfer} />
          </div>
        </div>
      )}
    </div>
  )
}

export default FileSecurityBody
