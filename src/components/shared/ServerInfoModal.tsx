import { useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Copy } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { Server as ServerType } from '@/types/server'

interface Props {
  servers: ServerType[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

const ServerInfoModal = ({ servers, open, onOpenChange }: Props) => {
  const { t } = useTranslation()
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const handleCopy = useCallback((serverId: number, key: string, url: string) => {
    const id = `${serverId}-${key}`
    navigator.clipboard.writeText(url)
    setCopiedKey(id)
    setTimeout(() => setCopiedKey((prev) => (prev === id ? null : prev)), 1500)
  }, [])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] max-w-[520px] gap-0 overflow-hidden rounded-2xl border border-slate-200/60 p-0 shadow-2xl">
        {/* Glassmorphism header */}
        <DialogHeader className="border-b border-slate-100 bg-gradient-to-b from-slate-50/80 to-white px-5 pt-4 pb-3">
          <DialogTitle className="text-[13px] font-semibold tracking-tight text-slate-700">
            {t('server-info-title')}
            {servers.length > 0 && (
              <span className="ml-2 text-[11px] font-normal text-slate-400">
                {servers.reduce((sum, s) => sum + Object.keys(s.hosts).length, 0)} hosts
              </span>
            )}
          </DialogTitle>
        </DialogHeader>

        {servers.length === 0 ? (
          <p className="px-5 py-14 text-center text-[13px] text-slate-400">
            {t('server-info-no-servers')}
          </p>
        ) : (
          <div className="overflow-y-auto" style={{ maxHeight: 'calc(85vh - 48px)' }}>
            {servers.map((server, si) => {
              const hostEntries = Object.entries(server.hosts)
              return (
                <div key={server.id}>
                  {/* Server group header */}
                  <div
                    className={`sticky top-0 z-10 flex items-center gap-2 bg-white/90 px-5 py-[6px] backdrop-blur-md ${si > 0 ? 'border-t border-slate-100' : ''}`}
                  >
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    <span className="text-[11px] font-semibold text-slate-500">{server.name}</span>
                  </div>

                  {/* Host entries */}
                  <div className="px-2 pb-1">
                    {hostEntries.map(([key, url]) => {
                      const copyId = `${server.id}-${key}`
                      const isCopied = copiedKey === copyId
                      return (
                        <div
                          key={key}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleCopy(server.id, key, url)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              handleCopy(server.id, key, url)
                            }
                          }}
                          className="group flex cursor-pointer items-center gap-3 rounded-lg px-3 py-[7px] transition-all duration-150 hover:bg-slate-50"
                        >
                          {/* Key */}
                          <span className="w-[72px] shrink-0 text-[12px] font-semibold text-slate-700">
                            {key}
                          </span>

                          {/* URL */}
                          <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] leading-snug text-slate-400 transition-colors group-hover:text-slate-500">
                            {url}
                          </span>

                          {/* Copy indicator */}
                          {isCopied ? (
                            <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-emerald-500">
                              <Check className="h-3 w-3" />
                            </span>
                          ) : (
                            <Copy className="h-3 w-3 shrink-0 text-slate-200 transition-colors group-hover:text-slate-400" />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ServerInfoModal
