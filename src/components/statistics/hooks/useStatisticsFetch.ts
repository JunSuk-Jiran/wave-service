import { useEffect, useReducer } from 'react'

interface FetchState<T> {
  data: T | null
  loading: boolean
  error: boolean
}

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

/**
 * Shared data fetching hook for statistics section components.
 * IMPORTANT: `deps` array values MUST be primitives or stable references.
 * Passing inline objects/arrays will cause infinite re-render loops.
 * Good: [dateRange.start, dateRange.end], [afterMonths], []
 * Bad: [{ start, end }], [params]
 * If a third domain needs this pattern, promote to src/hooks/useFetch.ts.
 */
export function useStatisticsFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: unknown[] = [],
): FetchState<T> {
  const [state, dispatch] = useReducer(fetchReducer<T>, {
    data: null,
    loading: true,
    error: false,
  })

  useEffect(() => {
    const controller = new AbortController()
    dispatch({ type: 'FETCH_INIT' })

    fetcher(controller.signal)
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
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps

  return state
}
