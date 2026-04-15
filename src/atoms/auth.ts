import { atom } from 'jotai'
import { TOKEN_KEY, parseToken } from '@/services/authService'
import type { AuthUser } from '@/services/authService'

export type { AuthUser }

/** localStorage에서 JWT payload를 파싱해 초기 사용자 정보 복원 */
function getInitialUser(): AuthUser | null {
  const token = localStorage.getItem(TOKEN_KEY)
  if (!token) return null

  try {
    return parseToken(token)
  } catch {
    return null
  }
}

export const authUserAtom = atom<AuthUser | null>(getInitialUser())
export const isAuthenticatedAtom = atom((get) => get(authUserAtom) !== null)

/** ROLE_CHIEF_DEVELOPER scope 보유 여부 */
export const isChiefDeveloperAtom = atom((get) => {
  const user = get(authUserAtom)
  return user?.scopes.includes('ROLE_CHIEF_DEVELOPER') ?? false
})
