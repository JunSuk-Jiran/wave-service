export interface PolicySummary {
  id: string
  name: string | null
  type: string | null
  company_id: number | null
  color: string | null
  default: boolean | null
}

export interface PolicyDetail {
  id: string
  name: string
  memo: string | null
  default: boolean
  color: string
  templates: PolicyTemplate[]
  applies: PolicyApply[]
  updated_at: string | null
}

export type PolicyTemplateType = 'access_security' | 'file_security' | 'communication_control'

export interface AccessSecurityConstraint {
  mobile: boolean
  pc: boolean
  browser: boolean
}

export interface FileSaveConstraint {
  pc: boolean
  mobile: boolean
  browser: boolean
}

export interface FileSecurityConstraint {
  save: FileSaveConstraint
  preview: FileSaveConstraint
  remote_control: { transfer: boolean }
}

export interface ChatConfig {
  secret: boolean
  constraint: boolean
  edit_time_limit: number
}

export interface ChannelChatConfig {
  constraint: boolean
  edit_time_limit: number
  retrieve_type: number
}

export interface MessageConfig {
  constraint: boolean
}

interface PolicyTemplateBase {
  id: string | null
  active: boolean
  name: string
  updated_at: string | null
}

export interface AccessSecurityTemplate extends PolicyTemplateBase {
  type: 'access_security'
  constraint?: AccessSecurityConstraint
  ips?: PolicyIp[]
}

export interface FileSecurityTemplate extends PolicyTemplateBase {
  type: 'file_security'
  constraint?: FileSecurityConstraint
}

export interface CommunicationControlTemplate extends PolicyTemplateBase {
  type: 'communication_control'
  chat?: ChatConfig
  channel_chat?: ChannelChatConfig
  message?: MessageConfig
}

export type PolicyTemplate =
  | AccessSecurityTemplate
  | FileSecurityTemplate
  | CommunicationControlTemplate

export interface PolicyApply {
  type: 'company' | 'department' | 'user'
  id: number
  name: string
  created_at: string
}

export interface PolicyIp {
  id: string | null
  name: string | null
  min: string
  max: string
  active: boolean
}
