---
name: hook-guide
description: 커스텀 훅 생성, use* 함수 작성, 훅 반환값 설계, .ts/.tsx 확장자 결정, useCallback 뮤테이션 패턴 작업 시 참조. 새 훅을 만들거나 기존 훅의 반환 구조를 변경할 때 반드시 확인할 것.
---

# 훅 규칙

## 반환 패턴

`{ status, action }` 구조로 상태와 액션을 분리

> 호출자가 필요한 것만 구조분해(`const { categories } = useCategory()`)할 수 있어 결합도가 낮아진다. 배열 반환(`[value, setter]`)은 위치 기반이라 필드가 늘어나면 실수하기 쉽다.

```ts
import { useState, useCallback } from 'react'
import { api } from '@/lib/apiClient'
import { useErrorHandler } from '@/hooks/useErrorHandler'

const useCategory = () => {
  const { handleError } = useErrorHandler()
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await api.get('/admin/categories')
      setCategories(res.data.data ?? [])
    } catch (error) {
      handleError(error)
    } finally {
      setIsLoading(false)
    }
  }, [handleError])

  const createCategory = useCallback(async (params: CreateCategoryRequest) => {
    try {
      await api.post('/admin/categories', params)
      await fetchCategories()
    } catch (error) {
      handleError(error)
    }
  }, [handleError, fetchCategories])

  return {
    // status
    categories,
    isLoading,
    // action
    fetchCategories,
    createCategory,
  }
}
```

> IMPORTANT: 이 프로젝트는 React Query를 사용하지 않는다. `useState` + `useCallback` + Axios 직접 호출 패턴을 사용하며, 에러 처리는 `useErrorHandler`로 통일한다. Jotai는 컴포넌트 간 공유가 필요한 전역 상태에만 사용한다.

## 확장자 규칙

- 훅에서 JSX 반환 금지 -> `.ts` 확장자 사용 — 훅이 JSX를 반환하면 로직과 렌더링의 관심사 분리가 무너진다. 렌더링은 컴포넌트의 책임이다.
- 테이블 컬럼 JSX 렌더 정의는 `.tsx` 컴포넌트에서 담당 (훅 아님)
