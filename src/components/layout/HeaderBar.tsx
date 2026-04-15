import { useAtom } from 'jotai'
import { useTranslation } from 'react-i18next'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import { sidebarOpenAtom } from '@/atoms/sidebar'
import { selectedServerAtom } from '@/atoms/server'
import { SERVERS, serversByKey } from '@/constants/servers'
import { logout } from '@/services/authService'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import ServerLabel from '@/components/shared/ServerLabel'

const HeaderBar = () => {
  const { t } = useTranslation()
  const [sidebarOpen] = useAtom(sidebarOpenAtom)
  const [selectedServer, setSelectedServer] = useAtom(selectedServerAtom)

  const handleServerChange = (key: string) => {
    const server = serversByKey.get(key)
    if (!server || server.key === selectedServer.key) return

    setSelectedServer(server)
    window.location.reload()
  }

  return (
    <header
      className={cn(
        'fixed top-0 right-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur-sm px-6 transition-all duration-300 ease-in-out',
        sidebarOpen ? 'left-60' : 'left-16',
      )}
    >
      {/* 왼쪽: 페이지 타이틀 영역 (추후 확장) */}
      <div />

      {/* 오른쪽: 서버 셀렉터 + 로그아웃 */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-400">{t('server', '서버')}</span>
        <Select value={selectedServer.key} onValueChange={handleServerChange}>
          <SelectTrigger className="w-[180px] h-8 text-sm">
            <SelectValue>
              <ServerLabel server={selectedServer} />
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {SERVERS.map((server) => (
              <SelectItem key={server.key} value={server.key}>
                <ServerLabel server={server} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="h-4 w-px bg-slate-200" />

        <Button variant="ghost" size="sm" onClick={logout} className="gap-1.5 text-slate-500">
          <LogOut className="h-3.5 w-3.5" />
          <span className="text-xs">{t('login-logout')}</span>
        </Button>
      </div>
    </header>
  )
}

export default HeaderBar
