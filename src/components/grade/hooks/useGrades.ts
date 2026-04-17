import { useEffect, useState } from 'react'
import { useAtom, useAtomValue } from 'jotai'
import { gradesAtom, gradesFetchedAtom, gradeMapAtom } from '@/atoms/grade'
import { getGrades } from '@/services/gradeService'

/**
 * 등급 목록을 fetch하고 atom에 캐싱하는 훅
 * - 이미 fetch된 경우 재요청하지 않음
 * - 빈 배열 응답도 정상 처리 (무한 재요청 방지)
 */
export function useGrades() {
  const [grades, setGrades] = useAtom(gradesAtom)
  const [fetched, setFetched] = useAtom(gradesFetchedAtom)
  const gradeMap = useAtomValue(gradeMapAtom)
  const [loading, setLoading] = useState(!fetched)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (fetched) return

    const controller = new AbortController()

    getGrades(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return
        setGrades(data)
        setFetched(true)
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!controller.signal.aborted) setError(true)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [fetched, setGrades, setFetched])

  return { grades, gradeMap, loading, error }
}
