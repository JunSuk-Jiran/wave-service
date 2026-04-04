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
}
