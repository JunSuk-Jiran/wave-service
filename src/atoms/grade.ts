import { atom } from 'jotai'
import type { Grade } from '@/types/grade'

/** 등급 목록 캐시 — 앱 시작 시 1회 호출 후 캐싱 */
export const gradesAtom = atom<Grade[]>([])

/** fetch 완료 플래그 — 빈 배열 응답 시 무한 재요청 방지 */
export const gradesFetchedAtom = atom(false)

/** name → Grade 매핑 — 회사 상세에서 등급 조회용 */
export const gradeMapAtom = atom((get) => {
  const grades = get(gradesAtom)
  return new Map(grades.map((g) => [g.name, g]))
})
