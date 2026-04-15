import { useCallback, useEffect, useReducer, useRef, useState } from 'react'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: boolean
}

type FetchResult<T> = FetchState<T> & { refetch: () => void }

type FetchAction<T> =
  | { type: 'FETCH_INIT' }
  | { type: 'FETCH_SUCCESS'; payload: T }
  | { type: 'FETCH_ERROR' }

function fetchReducer<T>(state: FetchState<T>, action: FetchAction<T>): FetchState<T> {
  switch (action.type) {
    case 'FETCH_INIT':
      return { ...state, loading: true, error: false }
    case 'FETCH_SUCCESS':
      return { data: action.payload, loading: false, error: false }
    case 'FETCH_ERROR':
      return { ...state, loading: false, error: true }
  }
}

type Primitive = string | number | boolean | null | undefined

/**
 * Shared data fetching hook for statistics section components.
 * `deps` accepts only primitives to prevent infinite re-render loops.
 * Good: [dateRange.start, dateRange.end], [afterMonths], []
 * Bad: [{ start, end }], [params]
 */
export function useStatisticsFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: readonly Primitive[] = [],
): FetchResult<T> {
  const [retryCount, setRetryCount] = useState(0)
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const [state, dispatch] = useReducer(fetchReducer<T>, {
    data: null,
    loading: true,
    error: false,
  })

  useEffect(() => {
    const controller = new AbortController()
    dispatch({ type: 'FETCH_INIT' })

    fetcherRef
      .current(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          dispatch({ type: 'FETCH_SUCCESS', payload: result })
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') return
        if (!controller.signal.aborted) {
          dispatch({ type: 'FETCH_ERROR' })
        }
      })

    return () => controller.abort()
  }, [...deps, retryCount]) // eslint-disable-line react-hooks/exhaustive-deps

  const refetch = useCallback(() => setRetryCount((c) => c + 1), [])

  return { ...state, refetch }
}
