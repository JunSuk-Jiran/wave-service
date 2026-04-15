import type { Server } from './server'

export interface Company {
  id: number
  cin: string | null
  name: string
  sync_id: string | null
  users_count: number
  departments_count: number
  managers_count: number
  agents_count: number
  last_login_at: string | null
  servers: Server[]
}

/** 회사 상세 조회 API 응답 — Company + 상세 전용 필드 */
export interface CompanyDetail extends Company {
  corporation: boolean
  grade: string
  bill_type: string
}
