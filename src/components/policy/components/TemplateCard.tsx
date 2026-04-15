import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Lock, FileText, MessageSquare, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import AccessSecurityBody from './AccessSecurityBody'
import FileSecurityBody from './FileSecurityBody'
import CommunicationBody from './CommunicationBody'
import type { PolicyTemplate, PolicyTemplateType } from '@/types/policy'

const TEMPLATE_CONFIG: Record<
  PolicyTemplateType,
  { icon: typeof Lock; label: string; color: string; bgColor: string }
> = {
  access_security: {
    icon: Lock,
    label: 'policy-template-access-security',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
  },
  file_security: {
    icon: FileText,
    label: 'policy-template-file-security',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
  },
  communication_control: {
    icon: MessageSquare,
    label: 'policy-template-communication-control',
    color: 'text-violet-600',
    bgColor: 'bg-violet-50',
  },
}

function TemplateCard({ template }: { template: PolicyTemplate }) {
  const { t } = useTranslation()
  const [expanded, setExpanded] = useState(true)

  const cfg = TEMPLATE_CONFIG[template.type]
  const Icon = cfg.icon

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border transition-colors',
        template.active ? 'border-slate-200 bg-white' : 'border-slate-100 bg-slate-50/50',
      )}
    >
      {/* Card Header */}
      <button
        type="button"
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        <div
          className={cn(
            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
            cfg.bgColor,
          )}
        >
          <Icon className={cn('h-4 w-4', cfg.color)} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-900">{template.name}</span>
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                template.active
                  ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/60'
                  : 'bg-slate-100 text-slate-500 ring-1 ring-slate-200/60',
              )}
            >
              {template.active ? t('policy-template-active') : t('policy-template-inactive')}
            </span>
          </div>
          <p className="text-xs text-slate-500">{t(cfg.label)}</p>
        </div>
        <ChevronDown
          className={cn(
            'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200',
            expanded ? 'rotate-0' : '-rotate-90',
          )}
        />
      </button>

      {/* Card Body */}
      {expanded && (
        <div className="border-t border-slate-100 px-4 py-4">
          {/* Inactive notice */}
          {!template.active && (
            <div className="mb-3 flex items-start gap-2 rounded-lg bg-slate-100 px-3 py-2">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <p className="text-xs text-slate-500">{t('policy-inactive-notice')}</p>
            </div>
          )}

          <div className={cn(!template.active && 'opacity-40 pointer-events-none')}>
            {template.type === 'access_security' && (
              <AccessSecurityBody constraint={template.constraint} ips={template.ips} />
            )}
            {template.type === 'file_security' && (
              <FileSecurityBody constraint={template.constraint} />
            )}
            {template.type === 'communication_control' && (
              <CommunicationBody
                chat={template.chat}
                channelChat={template.channel_chat}
                message={template.message}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TemplateCard
