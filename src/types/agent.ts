export type AgentType = 'windows' | 'macos' | 'aos' | 'ios' | 'browser' | 'cp_windows' | 'cp_macos'

export interface Agent {
  _id: string
  company_id: number | null
  user_id: number | null
  type: AgentType | null
  client_version: string | null
  name: string | null
  os: string | null
  authentication_at: string | null
  public_ip: string | null
  private_ip: string | null
  mac: string | null
  user: { id: number; name: string } | null
}
