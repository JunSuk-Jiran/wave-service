import apiClient from '@/lib/apiClient'

interface LoginResponse {
  id: number
  access_token: string
  token_type: string
  expired_in: number
}

const TOKEN_KEY = 'access-token'

/** 개발용 자동 로그인 — 로그인 UI 구현 전까지 사용 */
export async function devAutoLogin(): Promise<void> {
  if (localStorage.getItem(TOKEN_KEY)) return

  const { data } = await apiClient.post<LoginResponse>('/api/root/login', {
    username: 'ov_tf1',
    password: 'ov_tf1',
  })

  localStorage.setItem(TOKEN_KEY, data.access_token)
}
