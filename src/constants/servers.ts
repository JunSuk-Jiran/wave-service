/** API 서버 환경 설정 */

export interface ServerConfig {
  /** 서버 식별 키 */
  key: string
  /** 사용자에게 표시되는 라벨 */
  label: string
  /** API 베이스 URL */
  url: string
  /** 서버 상태 표시 컬러 (Tailwind 클래스용) */
  color: string
}

export const SERVERS: ServerConfig[] = [
  {
    key: 'local',
    label: '로컬서버',
    url: 'http://officewave',
    color: 'bg-slate-500',
  },
  {
    key: 'dev',
    label: '개발서버',
    url: 'https://api-dev.officewave.co.kr',
    color: 'bg-amber-500',
  },
  {
    key: 'prod',
    label: '운영서버',
    url: 'https://api.officewave.co.kr',
    color: 'bg-emerald-500',
  },
  {
    key: 's1next',
    label: 'S1 넥스트 운영',
    url: 'https://api.messenger.s1next.com',
    color: 'bg-blue-500',
  },
  {
    key: 'jiran',
    label: '지란지교서버',
    url: 'https://jiran-api.officewave.co.kr/api',
    color: 'bg-rose-500',
  },
]

/** key → ServerConfig O(1) 룩업용 Map */
export const serversByKey = new Map(SERVERS.map((s) => [s.key, s]))

/** 기본 서버: 운영서버 (지원팀이 가장 자주 사용) */
export const DEFAULT_SERVER_KEY = 'prod'

/** localStorage 키 */
export const SERVER_STORAGE_KEY = 'selected-server'
