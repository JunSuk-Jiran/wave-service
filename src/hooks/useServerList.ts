import { useState, useEffect, useCallback, useRef } from 'react'

import useDebounce from '@/hooks/useDebounce'
import type { SortState } from '@/types/common'

interface FetchResult<T> {
  data: T[]
  total: number
  lastPage: number
}

interface UseServerListOptions<T> {
  fetchFn: (params: Record<string, unknown>, signal?: AbortSignal) => Promise<FetchResult<T>>
  defaultPerPage?: number
  defaultSearchField?: string
  defaultSort?: SortState | null
  filters?: Record<string, string>
}

const EMPTY_FILTERS: Record<string, string> = {}

const useServerList = <T>({
  fetchFn,
  defaultPerPage = 10,
  defaultSearchField = '',
  defaultSort: initialSort = null,
  filters = EMPTY_FILTERS,
}: UseServerListOptions<T>) => {
  const [data, setData] = useState<T[]>([])
  const [total, setTotal] = useState(0)
  const [lastPage, setLastPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [perPage, setPerPageState] = useState(defaultPerPage)
  const [search, setSearchInput] = useState('')
  const [searchField, setSearchField] = useState(defaultSearchField)
  const [sort, setSort] = useState<SortState | null>(initialSort)
  const [fetchTrigger, setFetchTrigger] = useState(0)

  const debouncedSearch = useDebounce(search, 300)
  const filtersRef = useRef(filters)
  filtersRef.current = filters

  const buildParams = useCallback(
    (targetPage: number) => {
      const params: Record<string, unknown> = {
        page: targetPage,
        per_page: perPage,
      }

      if (debouncedSearch.length >= 2) {
        params.search = debouncedSearch
        if (searchField) {
          params.search_field = searchField
        }
      }

      if (sort) {
        params.sort_column = sort.column
        params.sort_direction = sort.direction
      }

      const currentFilters = filtersRef.current
      for (const [key, value] of Object.entries(currentFilters)) {
        if (value) {
          params[key] = value
        }
      }

      return params
    },
    [perPage, debouncedSearch, searchField, sort, filters],
  )

  useEffect(() => {
    const controller = new AbortController()
    let cancelled = false

    const load = async () => {
      try {
        const params = buildParams(page)
        const result = await fetchFn(params, controller.signal)
        if (!cancelled) {
          setData(result.data)
          setTotal(result.total)
          setLastPage(result.lastPage)
        }
      } catch (error) {
        if (!cancelled && !(error instanceof DOMException && error.name === 'AbortError')) {
          setData([])
          setTotal(0)
          setLastPage(1)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
      controller.abort()
    }
  }, [page, buildParams, fetchFn, fetchTrigger])

  // search/sort/filter/perPage 변경 시 page=1로 리셋
  const prevDepsRef = useRef({ debouncedSearch, searchField, sort, perPage, filters })
  useEffect(() => {
    const prev = prevDepsRef.current
    const filtersChanged = JSON.stringify(filters) !== JSON.stringify(prev.filters)

    if (
      prev.debouncedSearch !== debouncedSearch ||
      prev.searchField !== searchField ||
      prev.sort !== sort ||
      prev.perPage !== perPage ||
      filtersChanged
    ) {
      setPage(1)
    }
    prevDepsRef.current = { debouncedSearch, searchField, sort, perPage, filters }
  }, [debouncedSearch, searchField, sort, perPage, filters])

  const toggleSort = useCallback((column: string) => {
    setSort((prev) => {
      if (!prev || prev.column !== column) {
        return { column, direction: 'asc' }
      }
      if (prev.direction === 'asc') {
        return { column, direction: 'desc' }
      }
      return null
    })
  }, [])

  const setPerPage = useCallback((value: number) => {
    setPerPageState(value)
  }, [])

  const reload = useCallback(() => {
    setFetchTrigger((n) => n + 1)
  }, [])

  return {
    // status
    data,
    total,
    lastPage,
    loading,
    page,
    perPage,
    search,
    searchField,
    sort,
    // action
    setPage,
    setSearch: setSearchInput,
    setSearchField,
    setSort,
    setPerPage,
    toggleSort,
    reload,
  }
}

export default useServerList
