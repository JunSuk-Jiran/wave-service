import { useState } from 'react'
import { toast } from 'sonner'
import i18n from '@/lib/i18n'
import { deleteDevices, logoutDevices } from '@/services/deviceService'
import type { Agent } from '@/types/agent'
import type { DeviceActionRequest } from '@/types/device'

type ActionType = 'delete' | 'logout'

interface ConfirmDialog {
  open: boolean
  type: ActionType
  agents: Agent[]
}

function useDeviceBulkAction(companyId: number, agents: Agent[], reload: () => void) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [actionLoading, setActionLoading] = useState(false)
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialog>({
    open: false,
    type: 'logout',
    agents: [],
  })

  const selectableAgents = agents.filter((a) => a.user_id !== null)
  const allSelectableSelected =
    selectableAgents.length > 0 && selectableAgents.every((a) => selectedIds.has(a._id))

  const toggleAll = () => {
    if (allSelectableSelected) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(selectableAgents.map((a) => a._id)))
    }
  }

  const toggleOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const openConfirm = (type: ActionType, targets: Agent[]) => {
    setConfirmDialog({ open: true, type, agents: targets })
  }

  const closeConfirm = () => {
    setConfirmDialog((prev) => ({ ...prev, open: false }))
  }

  const executeAction = async () => {
    const { type, agents: targets } = confirmDialog
    if (targets.length === 0) return

    setActionLoading(true)
    try {
      const grouped = new Map<number, string[]>()
      for (const agent of targets) {
        if (agent.user_id === null) continue
        const existing = grouped.get(agent.user_id) ?? []
        existing.push(agent._id)
        grouped.set(agent.user_id, existing)
      }

      const fn = type === 'delete' ? deleteDevices : logoutDevices
      const entries = Array.from(grouped.entries())
      const results = await Promise.allSettled(
        entries.map(([userId, deviceIds]) => {
          const request: DeviceActionRequest = {
            company_id: companyId,
            user_id: userId,
            device_ids: deviceIds,
          }
          return fn(request)
        }),
      )

      let succeededDevices = 0
      let failedDevices = 0
      results.forEach((r, idx) => {
        const deviceCount = entries[idx][1].length
        if (r.status === 'fulfilled') {
          succeededDevices += deviceCount
        } else {
          failedDevices += deviceCount
        }
      })

      const t = i18n.t.bind(i18n)

      if (failedDevices > 0 && succeededDevices > 0) {
        toast.warning(
          t('device-action-partial', { succeeded: succeededDevices, failed: failedDevices }),
        )
      } else if (failedDevices > 0) {
        toast.error(t('device-action-all-failed', { count: failedDevices }))
      } else {
        toast.success(t('device-action-success', { count: succeededDevices }))
      }

      setSelectedIds(new Set())
      reload()
    } finally {
      setActionLoading(false)
      closeConfirm()
    }
  }

  const selectedAgents = agents.filter((a) => selectedIds.has(a._id))

  return {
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
  }
}

export type { ActionType }
export default useDeviceBulkAction
