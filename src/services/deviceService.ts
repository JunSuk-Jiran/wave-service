import apiClient from '@/lib/apiClient'
import type { DeviceActionRequest } from '@/types/device'

export async function deleteDevices(request: DeviceActionRequest): Promise<void> {
  await apiClient.delete('/api/service/devices/', { data: request })
}

export async function logoutDevices(request: DeviceActionRequest): Promise<void> {
  await apiClient.post('/api/service/devices/logout', request)
}
