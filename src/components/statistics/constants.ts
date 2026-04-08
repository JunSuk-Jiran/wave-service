export const METRIC_GROUPS = [
  {
    key: 'core',
    labelKey: 'statistics-kpi-core',
    metrics: ['companies', 'users', 'agents'],
  },
  {
    key: 'communication',
    labelKey: 'statistics-kpi-communication',
    metrics: ['chats', 'chatrooms', 'messages', 'channel_chats', 'channels'],
  },
  {
    key: 'content',
    labelKey: 'statistics-kpi-content',
    metrics: ['files', 'notifications', 'notices', 'projects', 'notes'],
  },
  {
    key: 'storage',
    labelKey: 'statistics-kpi-storage',
    metrics: [
      'file_size',
      'notice_file_size',
      'chat_file_size',
      'message_file_size',
      'note_file_size',
      'channel_chat_file_size',
    ],
  },
] as const

export const CHART_GROUPS = [
  {
    key: 'core',
    labelKey: 'statistics-kpi-core',
    metrics: ['new_companies', 'new_users', 'new_agents'],
  },
  {
    key: 'communication',
    labelKey: 'statistics-kpi-communication',
    metrics: ['new_chats', 'new_chatrooms', 'new_messages', 'new_channel_chats', 'new_channels'],
  },
  {
    key: 'content',
    labelKey: 'statistics-kpi-content',
    metrics: ['new_files', 'new_notifications', 'new_notices', 'new_projects', 'new_notes'],
  },
] as const

export const RANKING_TABS = [
  { key: 'users', labelKey: 'statistics-ranking-tab-users' },
  { key: 'agents', labelKey: 'statistics-ranking-tab-agents' },
  { key: 'chats', labelKey: 'statistics-ranking-tab-chats' },
  { key: 'messages', labelKey: 'statistics-ranking-tab-messages' },
  { key: 'file_size', labelKey: 'statistics-ranking-tab-file-size' },
] as const

export const METRIC_COLORS: Record<string, string> = {
  new_companies: '#3b82f6',
  new_users: '#8b5cf6',
  new_agents: '#10b981',
  new_chats: '#f59e0b',
  new_chatrooms: '#ef4444',
  new_messages: '#6366f1',
  new_channel_chats: '#ec4899',
  new_channels: '#14b8a6',
  new_files: '#f97316',
  new_notifications: '#a855f7',
  new_notices: '#06b6d4',
  new_projects: '#84cc16',
  new_notes: '#eab308',
}

export const PLATFORM_LABELS: Record<string, string> = {
  aos: 'Android',
  ios: 'iOS',
  windows: 'Windows',
  macos: 'macOS',
}

export const PLATFORM_COLORS: Record<string, string> = {
  aos: '#34a853',
  ios: '#007aff',
  windows: '#00a4ef',
  macos: '#a2845e',
}

export const OS_PERIOD_OPTIONS = [
  { value: 1, labelKey: 'statistics-os-period-1m' },
  { value: 3, labelKey: 'statistics-os-period-3m' },
  { value: 6, labelKey: 'statistics-os-period-6m' },
  { value: 12, labelKey: 'statistics-os-period-1y' },
] as const

export const STORAGE_METRICS = new Set([
  'file_size',
  'notice_file_size',
  'chat_file_size',
  'message_file_size',
  'note_file_size',
  'channel_chat_file_size',
])

export const COMPANY_KPI_GROUPS = [
  {
    key: 'core',
    labelKey: 'statistics-kpi-core',
    metrics: ['users', 'agents'],
  },
  {
    key: 'communication',
    labelKey: 'statistics-kpi-communication',
    metrics: ['chats', 'chatrooms', 'messages', 'channel_chats', 'channels'],
  },
] as const
