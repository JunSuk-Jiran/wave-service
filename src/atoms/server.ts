import { atom } from 'jotai'
import { DEFAULT_SERVER_KEY, SERVER_STORAGE_KEY, serversByKey } from '@/constants/servers'
import type { ServerConfig } from '@/constants/servers'

/** localStorage에서 저장된 서버 키를 읽어 유효한 ServerConfig 반환 */
const getInitialServer = (): ServerConfig => {
  const savedKey = localStorage.getItem(SERVER_STORAGE_KEY)
  const found = savedKey ? serversByKey.get(savedKey) : undefined
  return found ?? serversByKey.get(DEFAULT_SERVER_KEY)!
}

/** 현재 선택된 서버 atom — 변경 시 localStorage에 자동 저장 */
const baseServerAtom = atom<ServerConfig>(getInitialServer())

export const selectedServerAtom = atom(
  (get) => get(baseServerAtom),
  (_get, set, newServer: ServerConfig) => {
    localStorage.setItem(SERVER_STORAGE_KEY, newServer.key)
    set(baseServerAtom, newServer)
  },
)
