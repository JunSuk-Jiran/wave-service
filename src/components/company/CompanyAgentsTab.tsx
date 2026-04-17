import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import {
  Monitor,
  Smartphone,
  Laptop,
  Globe,
  ScreenShare,
  MoreHorizontal,
  LogOut,
  Trash2,
  Loader2,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { searchCompanyAgents } from '@/services/agentService'
import useServerList from '@/hooks/useServerList'
import useDeviceBulkAction from './hooks/useDeviceBulkAction'
import CompanySearchBar from './CompanySearchBar'
import SortableHeader from './SortableHeader'
import Pagination from './Pagination'
import type { Agent, AgentType } from '@/types/agent'

interface Props {
  companyId: number
}

const SKELETON_ROWS = 8
const COLUMN_COUNT = 8

const TYPE_CONFIG: Record<AgentType, { icon: typeof Monitor; label: string; color: string }> = {
  windows: { icon: Monitor, label: 'Windows', color: 'text-blue-600 bg-blue-50' },
  macos: { icon: Laptop, label: 'macOS', color: 'text-slate-700 bg-slate-100' },
  aos: { icon: Smartphone, label: 'Android', color: 'text-emerald-600 bg-emerald-50' },
  ios: { icon: Smartphone, label: 'iOS', color: 'text-violet-600 bg-violet-50' },
  browser: { icon: Globe, label: 'Browser', color: 'text-orange-600 bg-orange-50' },
  cp_windows: { icon: ScreenShare, label: 'CP Windows', color: 'text-sky-600 bg-sky-50' },
  cp_macos: { icon: ScreenShare, label: 'CP macOS', color: 'text-pink-600 bg-pink-50' },
}

const CompanyAgentsTab = ({ companyId }: Props) => {
  const { t } = useTranslation()

  const fetchFn = useCallback(
    (params: Record<string, unknown>, signal?: AbortSignal) =>
      searchCompanyAgents(companyId, params, signal),
    [companyId],
  )

  const {
    data,
    total,
    lastPage,
    loading,
    page,
    perPage,
    search,
    sort,
    setPage,
    setSearch,
    setPerPage,
    toggleSort,
    reload,
  } = useServerList<Agent>({
    fetchFn,
    defaultSort: { column: 'authentication_at', direction: 'desc' },
  })

  const {
    selectedIds,
    selectedAgents,
    allSelectableSelected,
    actionLoading,
    confirmDialog,
    toggleAll,
    toggleOne,
    openConfirm,
    closeConfirm,
    executeAction,
  } = useDeviceBulkAction(companyId, data, reload)

  if (loading && data.length === 0) {
    return (
      <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/60">
              {Array.from({ length: COLUMN_COUNT }).map((_, i) => (
                <th key={i} className="px-4 py-3">
                  <Skeleton className="h-4 w-20" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: SKELETON_ROWS }).map((_, i) => (
              <tr key={i} className="border-b border-slate-50">
                {Array.from({ length: COLUMN_COUNT }).map((_, j) => (
                  <td key={j} className="px-4 py-3">
                    <Skeleton className="h-4 w-full" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="mt-3 space-y-3">
      {/* Search */}
      <CompanySearchBar
        value={search}
        onChange={setSearch}
        placeholder={t('agent-search-placeholder')}
      />

      {/* Bulk action bar */}
      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-2.5 animate-in slide-in-from-top-1 duration-200">
          <span className="text-sm font-medium text-primary-700">
            {t('device-selected-count', { count: selectedIds.size })}
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => openConfirm('logout', selectedAgents)}
              disabled={actionLoading}
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('device-action-logout')}
            </Button>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => openConfirm('delete', selectedAgents)}
              disabled={actionLoading}
            >
              <Trash2 className="h-3.5 w-3.5" />
              {t('device-action-delete')}
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      {data.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white py-12">
          <Monitor className="mb-3 h-6 w-6 text-slate-300" />
          <p className="text-sm text-slate-500">{t('no-search-results')}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/60">
                  <th className="w-10 px-3 py-3">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer"
                      checked={allSelectableSelected}
                      onChange={toggleAll}
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-user')}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-type')}
                  </th>
                  <SortableHeader
                    label={t('agent-os')}
                    column="os"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t('agent-ip')}
                  </th>
                  <SortableHeader
                    label={t('agent-version')}
                    column="client_version"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <SortableHeader
                    label={t('agent-last-auth')}
                    column="authentication_at"
                    sort={sort}
                    onSort={toggleSort}
                  />
                  <th className="w-12 px-3 py-3" />
                </tr>
              </thead>
              <tbody>
                {data.map((agent, index) => {
                  const typeCfg = agent.type ? TYPE_CONFIG[agent.type] : null
                  const TypeIcon = typeCfg?.icon ?? Monitor
                  const isSelected = selectedIds.has(agent._id)
                  const isSelectable = agent.user_id !== null
                  return (
                    <tr
                      key={agent._id}
                      className={cn(
                        'border-b border-slate-50 transition-colors',
                        isSelected
                          ? 'bg-primary-50/50'
                          : index % 2 === 0
                            ? 'bg-white hover:bg-primary-50/30'
                            : 'bg-slate-50/20 hover:bg-primary-50/30',
                      )}
                    >
                      <td className="px-3 py-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          checked={isSelected}
                          disabled={!isSelectable}
                          onChange={() => toggleOne(agent._id)}
                        />
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-slate-900">
                        {agent.user?.name ?? agent.name ?? '-'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium',
                            typeCfg?.color ?? 'text-slate-600 bg-slate-100',
                          )}
                        >
                          <TypeIcon className="h-3 w-3" />
                          {typeCfg?.label ?? agent.type ?? '-'}
                        </span>
                      </td>
                      <td
                        className="max-w-[200px] truncate px-4 py-3 text-left text-xs text-slate-600"
                        title={agent.os ?? ''}
                      >
                        {agent.os ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-left">
                        <div className="font-mono text-xs text-slate-700">
                          {agent.private_ip ?? '-'}
                        </div>
                        <div className="font-mono text-xs text-slate-400">
                          {agent.public_ip ?? '-'}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-left font-mono text-xs text-slate-600">
                        {agent.client_version ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-left text-sm text-slate-500">
                        {agent.authentication_at
                          ? format(new Date(agent.authentication_at), 'yyyy-MM-dd HH:mm')
                          : '-'}
                      </td>
                      <td className="px-3 py-3">
                        {isSelectable && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                className="flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-40">
                              <DropdownMenuItem
                                onClick={() => openConfirm('logout', [agent])}
                                className="cursor-pointer"
                              >
                                <LogOut className="mr-2 h-3.5 w-3.5" />
                                {t('device-action-logout')}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openConfirm('delete', [agent])}
                                className="cursor-pointer text-red-600 focus:text-red-600"
                              >
                                <Trash2 className="mr-2 h-3.5 w-3.5" />
                                {t('device-action-delete')}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={lastPage}
        total={total}
        perPage={perPage}
        onPageChange={setPage}
        onPerPageChange={setPerPage}
      />

      {/* Confirmation Dialog */}
      <Dialog open={confirmDialog.open} onOpenChange={(open) => !open && closeConfirm()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {confirmDialog.type === 'delete'
                ? t('device-delete-confirm-title')
                : t('device-logout-confirm-title')}
            </DialogTitle>
            <DialogDescription>
              {confirmDialog.agents.length === 1
                ? confirmDialog.type === 'delete'
                  ? t('device-delete-confirm-single', {
                      name:
                        confirmDialog.agents[0].user?.name ?? confirmDialog.agents[0].name ?? '-',
                      type:
                        (confirmDialog.agents[0].type
                          ? TYPE_CONFIG[confirmDialog.agents[0].type]?.label
                          : null) ?? '-',
                    })
                  : t('device-logout-confirm-single', {
                      name:
                        confirmDialog.agents[0].user?.name ?? confirmDialog.agents[0].name ?? '-',
                      type:
                        (confirmDialog.agents[0].type
                          ? TYPE_CONFIG[confirmDialog.agents[0].type]?.label
                          : null) ?? '-',
                    })
                : confirmDialog.type === 'delete'
                  ? t('device-delete-confirm-bulk', { count: confirmDialog.agents.length })
                  : t('device-logout-confirm-bulk', { count: confirmDialog.agents.length })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={closeConfirm} disabled={actionLoading}>
              {t('cancel')}
            </Button>
            <Button
              variant={confirmDialog.type === 'delete' ? 'destructive' : 'default'}
              onClick={executeAction}
              disabled={actionLoading}
            >
              {actionLoading && <Loader2 className="h-4 w-4 animate-spin" />}
              {confirmDialog.type === 'delete'
                ? t('device-action-delete')
                : t('device-action-logout')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CompanyAgentsTab
