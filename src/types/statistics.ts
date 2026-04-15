export interface TotalStatistic {
  type: string
  value: number
  fluctuation: number
}

export interface PeriodStatistic {
  date: string
  start_date: string
  end_date: string
  new_companies: number
  new_users: number
  new_agents: number
  new_chats: number
  new_chatrooms: number
  new_messages: number
  new_files: number
  new_file_size: number
  new_notifications: number
  new_notices: number
  new_projects: number
  new_channel_chats: number
  new_channels: number
  new_notes: number
  companies: number
  users: number
  agents: number
  chats: number
  chatrooms: number
  messages: number
  files: number
  file_size: number
  notifications: number
  notices: number
  projects: number
  channel_chats: number
  channels: number
  notes: number
  notice_file_size: number
  chat_file_size: number
  message_file_size: number
  note_file_size: number
  channel_chat_file_size: number
  uploaded_size: number
  uploaded_count: number
  downloaded_size: number
  downloaded_count: number
}

export interface RankingItem {
  ranking: number
  value: number
  company_id: number
  company_name: string
  type: string
}

export type RankingsResponse = Record<string, RankingItem[]>

export interface OsInfo {
  version: string
  count: number
}

export interface AgentDistribution {
  type: string
  total_count: number
  os_info: OsInfo[]
}

export type PeriodType = 'daily' | 'weekly' | 'monthly' | 'yearly'
