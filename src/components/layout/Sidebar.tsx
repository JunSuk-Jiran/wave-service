import { useAtom } from 'jotai'
import { Link, useMatchRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { BarChart3, Building2, ShieldCheck, PanelLeftClose, PanelLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { sidebarOpenAtom } from '@/atoms/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'

const NAV_ITEMS = [
  { to: '/statistics', icon: BarChart3, labelKey: 'statistics-dashboard' },
  { to: '/companies', icon: Building2, labelKey: 'company-list' },
  { to: '/policies', icon: ShieldCheck, labelKey: 'policy-list' },
] as const

const Sidebar = () => {
  const { t } = useTranslation()
  const [open, setOpen] = useAtom(sidebarOpenAtom)
  const matchRoute = useMatchRoute()

  return (
    <TooltipProvider delayDuration={0}>
      <aside
        className={cn(
          'fixed left-0 top-0 z-30 flex h-screen flex-col border-r border-slate-200 bg-white transition-[width] duration-300 ease-in-out',
          open ? 'w-60' : 'w-16',
        )}
      >
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center border-b border-slate-100">
          <div className="flex w-16 shrink-0 items-center justify-center">
            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
              onClick={() => setOpen(!open)}
            >
              {open ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
            </button>
          </div>
          <div className="overflow-hidden">
            <span
              className={cn(
                'block whitespace-nowrap text-sm font-semibold tracking-tight text-primary-700 transition-all duration-300',
                open ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0',
              )}
            >
              Wave Support
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 py-3 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = matchRoute({ to: item.to, fuzzy: true })
            const link = (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  'flex items-center rounded-lg py-2 text-sm font-medium transition-colors duration-200 cursor-pointer',
                  isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )}
              >
                {/* 아이콘: 항상 고정 너비 컨테이너에 중앙 정렬 */}
                <div className="flex w-12 shrink-0 items-center justify-center">
                  <item.icon className="h-[18px] w-[18px] shrink-0" />
                </div>
                {/* 텍스트: overflow-hidden + translate로 부드럽게 등장 */}
                <div className="overflow-hidden">
                  <span
                    className={cn(
                      'block whitespace-nowrap transition-all duration-300',
                      open ? 'translate-x-0 opacity-100' : '-translate-x-4 opacity-0',
                    )}
                  >
                    {t(item.labelKey)}
                  </span>
                </div>
              </Link>
            )

            if (!open) {
              return (
                <Tooltip key={item.to}>
                  <TooltipTrigger asChild>{link}</TooltipTrigger>
                  <TooltipContent side="right">{t(item.labelKey)}</TooltipContent>
                </Tooltip>
              )
            }

            return link
          })}
        </nav>
      </aside>
    </TooltipProvider>
  )
}

export default Sidebar
