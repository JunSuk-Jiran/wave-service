import apiClient from '@/lib/apiClient'

export interface AuthUser {
  dev_id: number
  account: string
  name: string
  scopes: string[]
}

interface LoginResponse {
  id: number
  access_token: string
  token_type: string
  expired_in: string
}

export const TOKEN_KEY = 'access-token'

/** JWT payload에서 AuthUser 정보 추출 */
export function parseToken(token: string): AuthUser {
  const payload = JSON.parse(atob(token.split('.')[1]))
  return {
    dev_id: payload.dev_id,
    account: payload.account,
    name: payload.name,
    scopes: payload.scopes ?? [],
  }
}

/** 로그인 — JWT 토큰 발급 후 localStorage 저장 */
export async function login(username: string, password: string): Promise<AuthUser> {
  const { data } = await apiClient.post<LoginResponse>('/api/service/login', { username, password })

  localStorage.setItem(TOKEN_KEY, data.access_token)
  return parseToken(data.access_token)
}

/** 로그아웃 — 토큰 제거 후 /login 이동 (full reload로 Jotai 상태 자동 초기화) */
export function logout(): void {
  localStorage.removeItem(TOKEN_KEY)
  window.location.href = '/login'
}

/** 저장된 토큰 존재 여부 */
export function hasToken(): boolean {
  return !!localStorage.getItem(TOKEN_KEY)
}

/** scope 기반 기본 리다이렉트 경로 */
export function getScopeRedirectPath(scopes: string[]): string {
  return scopes.includes('ROLE_CHIEF_DEVELOPER') ? '/statistics' : '/companies'
}
