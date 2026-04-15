/*
 * ── Metric Registry ──────────────────────────────────────────────
 * Single source of truth for metric grouping.
 * Each category defines its KPI (total) and chart (new_*) metrics.
 * The 5 exported group arrays are derived from this registry.
 */
interface MetricCategory {
  key: string
  labelKey: string
  /** KPI metrics — totals (e.g. 'users') */
  kpi: readonly string[]
  /** Chart metrics — new/delta (e.g. 'new_users'). Subset of kpi when patterns differ (storage). */
  chart: readonly string[]
  /** Whether this category includes 'companies' (total-level only) */
  hasTotalOnly?: readonly string[]
}

const METRIC_REGISTRY: readonly MetricCategory[] = [
  {
    key: 'core',
    labelKey: 'statistics-kpi-core',
    kpi: ['users', 'agents'],
    chart: ['new_users', 'new_agents'],
    hasTotalOnly: ['companies'],
  },
  {
    key: 'communication',
    labelKey: 'statistics-kpi-communication',
    kpi: ['chats', 'chatrooms', 'messages', 'channel_chats', 'channels'],
    chart: ['new_chats', 'new_chatrooms', 'new_messages', 'new_channel_chats', 'new_channels'],
  },
  {
    key: 'content',
    labelKey: 'statistics-kpi-content',
    kpi: ['files', 'notifications', 'notices', 'projects', 'notes'],
    chart: ['new_files', 'new_notifications', 'new_notices', 'new_projects', 'new_notes'],
  },
  {
    key: 'storage',
    labelKey: 'statistics-kpi-storage',
    kpi: [
      'file_size',
      'notice_file_size',
      'chat_file_size',
      'message_file_size',
      'note_file_size',
      'channel_chat_file_size',
      'uploaded_size',
      'downloaded_size',
    ],
    chart: ['new_file_size', 'new_uploaded_size', 'new_downloaded_size'],
  },
] as const

const buildGroups = (pick: (c: MetricCategory) => readonly string[]) =>
  METRIC_REGISTRY.map((cat) => ({
    key: cat.key,
    labelKey: cat.labelKey,
    metrics: pick(cat),
  }))

/** Total-level KPI (includes companies) */
export const METRIC_GROUPS = buildGroups((c) => [...(c.hasTotalOnly ?? []), ...c.kpi])

/** New-* chart metrics (includes new_companies) */
export const CHART_GROUPS = buildGroups((c) =>
  c.hasTotalOnly ? [`new_${c.hasTotalOnly[0]}`, ...c.chart] : [...c.chart],
)

export const RANKING_TABS = [
  { key: 'users', labelKey: 'statistics-ranking-tab-users' },
  { key: 'agents', labelKey: 'statistics-ranking-tab-agents' },
  { key: 'chats', labelKey: 'statistics-ranking-tab-chats' },
  { key: 'messages', labelKey: 'statistics-ranking-tab-messages' },
  { key: 'file_size', labelKey: 'statistics-ranking-tab-file-size' },
  { key: 'uploaded_size', labelKey: 'statistics-ranking-tab-uploaded-size' },
  { key: 'downloaded_size', labelKey: 'statistics-ranking-tab-downloaded-size' },
] as const

export const METRIC_COLORS: Record<string, string> = {
  new_companies: '#6da3f7',
  new_users: '#a78bfa',
  new_agents: '#5ecea0',
  new_chats: '#f6b95a',
  new_chatrooms: '#f09090',
  new_messages: '#8b8ff5',
  new_channel_chats: '#f0a0c8',
  new_channels: '#5ec6b8',
  new_files: '#f5a56e',
  new_notifications: '#c490f0',
  new_notices: '#58c8e0',
  new_projects: '#a0d860',
  new_notes: '#e8d05a',
  companies: '#6da3f7',
  users: '#a78bfa',
  agents: '#5ecea0',
  chats: '#f6b95a',
  chatrooms: '#f09090',
  messages: '#8b8ff5',
  channel_chats: '#f0a0c8',
  channels: '#5ec6b8',
  files: '#f5a56e',
  notifications: '#c490f0',
  notices: '#58c8e0',
  projects: '#a0d860',
  notes: '#e8d05a',
  file_size: '#6da3f7',
  notice_file_size: '#a78bfa',
  chat_file_size: '#f6b95a',
  message_file_size: '#f09090',
  note_file_size: '#5ecea0',
  channel_chat_file_size: '#f0a0c8',
  uploaded_size: '#68c5a8',
  uploaded_count: '#85d4bb',
  downloaded_size: '#e09070',
  downloaded_count: '#e8a890',
  new_file_size: '#6da3f7',
  new_notice_file_size: '#a78bfa',
  new_chat_file_size: '#f6b95a',
  new_message_file_size: '#f09090',
  new_note_file_size: '#5ecea0',
  new_channel_chat_file_size: '#f0a0c8',
  new_uploaded_size: '#68c5a8',
  new_uploaded_count: '#85d4bb',
  new_downloaded_size: '#e09070',
  new_downloaded_count: '#e8a890',
}

export const PLATFORM_LABELS: Record<string, string> = {
  aos: 'Android',
  ios: 'iOS',
  windows: 'Windows',
  macos: 'macOS',
}

export const PLATFORM_COLORS: Record<string, string> = {
  aos: '#93b8f7',
  ios: '#c4b5f5',
  windows: '#f6b95a',
  macos: '#a8e6d5',
}

export const OS_PERIOD_OPTIONS = [
  { value: 1, labelKey: 'statistics-os-period-1m' },
  { value: 3, labelKey: 'statistics-os-period-3m' },
  { value: 6, labelKey: 'statistics-os-period-6m' },
  { value: 12, labelKey: 'statistics-os-period-1y' },
] as const

export const NEW_PERIOD_PRESETS = [
  { key: '7d', labelKey: 'statistics-preset-7d' },
  { key: '14d', labelKey: 'statistics-preset-14d' },
  { key: '1m', labelKey: 'statistics-preset-1m' },
  { key: '3m', labelKey: 'statistics-preset-3m' },
  { key: '6m', labelKey: 'statistics-preset-6m' },
  { key: '1y', labelKey: 'statistics-preset-1y' },
] as const

export const TOTAL_PERIOD_PRESETS = [
  { key: '1m', labelKey: 'statistics-preset-1m' },
  { key: '3m', labelKey: 'statistics-preset-3m' },
  { key: '6m', labelKey: 'statistics-preset-6m' },
  { key: '1y', labelKey: 'statistics-preset-1y' },
  { key: '3y', labelKey: 'statistics-preset-3y' },
  { key: '5y', labelKey: 'statistics-preset-5y' },
] as const

export const PERIOD_LABEL_KEYS: Record<string, string> = {
  daily: 'statistics-period-daily',
  weekly: 'statistics-period-weekly',
  monthly: 'statistics-period-monthly',
  yearly: 'statistics-period-yearly',
}

export const KPI_GROUP_ACCENT_COLORS: Record<string, string> = {
  core: 'border-l-blue-400',
  communication: 'border-l-violet-400',
  content: 'border-l-amber-400',
  storage: 'border-l-emerald-400',
}

export const STORAGE_METRICS = new Set([
  'file_size',
  'notice_file_size',
  'chat_file_size',
  'message_file_size',
  'note_file_size',
  'channel_chat_file_size',
  'uploaded_size',
  'downloaded_size',
])

/** Company-level KPI (no 'companies' metric) */
export const COMPANY_KPI_GROUPS = buildGroups((c) => [...c.kpi])

/** Company-level chart (new_* without new_companies) */
export const COMPANY_CHART_GROUPS = buildGroups((c) => [...c.chart])

/** Total-level chart (total metrics including companies) */
export const TOTAL_CHART_GROUPS = buildGroups((c) => [...(c.hasTotalOnly ?? []), ...c.kpi])
