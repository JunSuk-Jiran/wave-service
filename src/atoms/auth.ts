import { atom } from 'jotai'

interface AuthUser {
  id: number
  name: string
  email: string
  role: string
}

export const authUserAtom = atom<AuthUser | null>(null)
export const isAuthenticatedAtom = atom((get) => get(authUserAtom) !== null)
