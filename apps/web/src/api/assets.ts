import { apiRequest } from './client.ts'

export const categories = [
  'computer',
  'smartphone',
  'tablet',
  'network',
  'online_account',
  'iot_device',
  'website',
  'server',
  'storage',
  'other',
] as const
export const importanceLevels = ['low', 'medium', 'high', 'critical'] as const
export type Category = (typeof categories)[number]
export type Importance = (typeof importanceLevels)[number]

export interface AssetInput {
  name: string
  category: Category
  importance: Importance
  operating_system: string | null
  description: string | null
}

export interface Asset extends AssetInput {
  id: number
  created_at: string
  updated_at: string
  archived_at: string | null
}

export interface AssetFilters {
  page: number
  limit: number
  search?: string
  category?: Category | ''
  importance?: Importance | ''
  archived?: boolean
}

export interface AssetPage {
  items: Asset[]
  total: number
  page: number
  limit: number
}

export function listAssets(
  token: string,
  filters: AssetFilters,
  signal: AbortSignal,
) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== '' && value !== undefined) params.set(key, String(value))
  }
  return apiRequest<AssetPage>('/assets?' + params, { signal }, token)
}

export function getAsset(token: string, id: number, signal: AbortSignal) {
  return apiRequest<Asset>('/assets/' + id, { signal }, token)
}

export function saveAsset(token: string, data: AssetInput, id?: number) {
  return apiRequest<Asset>(
    id ? '/assets/' + id : '/assets',
    {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(data),
    },
    token,
  )
}

export function changeArchive(
  token: string,
  id: number,
  action: 'archive' | 'restore',
) {
  return apiRequest<Asset>(`/assets/${id}/${action}`, { method: 'POST' }, token)
}
