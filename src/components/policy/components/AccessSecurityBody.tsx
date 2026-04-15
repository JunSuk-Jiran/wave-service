import { useTranslation } from 'react-i18next'
import { Monitor, Smartphone, Globe, Wifi } from 'lucide-react'
import { cn } from '@/lib/utils'
import PermissionBadge from './PermissionBadge'
import type { AccessSecurityConstraint, PolicyIp } from '@/types/policy'

function AccessSecurityBody({
  constraint,
  ips,
}: {
  constraint?: AccessSecurityConstraint
  ips?: PolicyIp[]
}) {
  const { t } = useTranslation()

  const devices = [
    { key: 'pc', icon: Monitor, label: t('policy-constraint-pc'), allowed: constraint?.pc },
    {
      key: 'mobile',
      icon: Smartphone,
      label: t('policy-constraint-mobile'),
      allowed: constraint?.mobile,
    },
    {
      key: 'browser',
      icon: Globe,
      label: t('policy-constraint-browser'),
      allowed: constraint?.browser,
    },
  ]

  return (
    <div className="space-y-4">
      {/* Device access grid */}
      <div className="grid grid-cols-3 gap-3">
        {devices.map((d) => {
          const DeviceIcon = d.icon
          return (
            <div
              key={d.key}
              className={cn(
                'flex flex-col items-center gap-2 rounded-lg border p-3 transition-colors',
                d.allowed ? 'border-emerald-200 bg-emerald-50/50' : 'border-red-200 bg-red-50/50',
              )}
            >
              <DeviceIcon
                className={cn('h-5 w-5', d.allowed ? 'text-emerald-600' : 'text-red-500')}
              />
              <span className="text-xs font-medium text-slate-700">{d.label}</span>
              <PermissionBadge allowed={d.allowed} />
            </div>
          )
        })}
      </div>

      {/* IP List */}
      {ips && ips.length > 0 && (
        <div className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Wifi className="h-3.5 w-3.5" />
            {t('policy-ip-list')}
          </h4>
          <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="px-3 py-2 text-left font-medium text-slate-500">
                    {t('policy-ip-name')}
                  </th>
                  <th className="px-3 py-2 text-left font-medium text-slate-500">
                    {t('policy-ip-range')}
                  </th>
                  <th className="px-3 py-2 text-center font-medium text-slate-500">
                    {t('policy-ip-active')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ips.map((ip, idx) => (
                  <tr key={ip.id ?? idx} className="border-b border-slate-50 last:border-b-0">
                    <td className="px-3 py-2 text-slate-700">{ip.name ?? '-'}</td>
                    <td className="px-3 py-2 font-mono text-slate-600">
                      {ip.min} ~ {ip.max}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <PermissionBadge allowed={ip.active} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccessSecurityBody
