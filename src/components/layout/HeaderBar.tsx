import { useAtom } from 'jotai'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import { sidebarOpenAtom } from '@/atoms/sidebar'
import { selectedServerAtom } from '@/atoms/server'
import { SERVERS, serversByKey } from '@/constants/servers'
import type { ServerConfig } from '@/constants/servers'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

/** 서버 셀렉터 트리거에 표시되는 컬러 도트 + 라벨 */
const ServerLabel = ({ server }: { server: ServerConfig }) => (
  <span className="flex items-center gap-2">
    <span className={cn('h-2 w-2 shrink-0 rounded-full', server.color)} />
    <span>{server.label}</span>
  </span>
)

const HeaderBar = () => {
  const { t } = useTranslation()
  const [sidebarOpen] = useAtom(sidebarOpenAtom)
  const [selectedServer, setSelectedServer] = useAtom(selectedServerAtom)

  const handleServerChange = (key: string) => {
    const server = serversByKey.get(key)
    if (!server || server.key === selectedServer.key) return

    setSelectedServer(server)
    // 서버 전환 시 페이지 리로드 — 서버별 독립 DB이므로 데이터 정합성 보장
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

      {/* 오른쪽: 서버 셀렉터 */}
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
      </div>
    </header>
  )
}

export default HeaderBar
