import type { Server } from './server'

export type WorkingStatus = 'Online' | 'Task' | 'Conference' | 'Outside' | 'Leave' | 'Home'

export interface User {
  id: number
  name: string
  email: string | null
  account: string | null
  company_id: number
  sync_id: string | null
  working_status: WorkingStatus | null
  servers: Server[]
}
