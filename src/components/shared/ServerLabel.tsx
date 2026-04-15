import { cn } from '@/lib/utils'
import type { ServerConfig } from '@/constants/servers'

const ServerLabel = ({ server }: { server: ServerConfig }) => (
  <span className="flex items-center gap-2">
    <span className={cn('h-2 w-2 shrink-0 rounded-full', server.color)} />
    <span>{server.label}</span>
  </span>
)

export default ServerLabel
