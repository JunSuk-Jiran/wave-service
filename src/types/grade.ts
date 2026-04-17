export interface Grade {
  name: string
  label: string
  is_free: boolean
  is_trial: boolean
  storage_size: number
  transfer_each_size_limit: number
  searchable_period: number
  default_exceeded_license_size: number
  default_exceeded_license_number: number
  features: string[]
  third_party_servers: string[]
}
