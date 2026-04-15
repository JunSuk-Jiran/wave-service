import { useAtom } from 'jotai'
import { Outlet } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { sidebarOpenAtom } from '@/atoms/sidebar'
import Sidebar from './Sidebar'
import HeaderBar from './HeaderBar'

const AppShell = () => {
  const [sidebarOpen] = useAtom(sidebarOpenAtom)

  return (
    <div className="h-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <HeaderBar />
      <main
        className={cn(
          'h-screen overflow-y-auto pt-14 transition-all duration-300 ease-in-out',
          sidebarOpen ? 'ml-60' : 'ml-16',
        )}
        style={{ scrollbarGutter: 'stable' }}
      >
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AppShell
