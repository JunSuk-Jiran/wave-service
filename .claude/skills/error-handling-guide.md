---
name: error-handling-guide
description: try/catch 작성, API 에러 처리, handleError() 호출, ErrorBoundary 배치, catch 블록 구현, 422 유효성 에러 분기, 빈 catch 금지 패턴 작업 시 참조. API 호출이 포함된 코드를 작성하거나 에러 처리를 추가할 때 반드시 확인할 것.
---

# 에러 처리 패턴

## 3계층 에러 처리 아키텍처

```
Layer 1: Axios 인터셉터 (글로벌)     — 인증 만료 자동 처리
Layer 2: useErrorHandler 훅 (공통)   — API 에러 → 사용자 다이얼로그
Layer 3: ErrorBoundary (렌더링)      — React 렌더링 에러 → 폴백 UI
```

각 계층은 독립적으로 동작하며, 상위 계층에서 처리되지 않은 에러만 하위 계층으로 전파된다.

## Layer 1: Axios 인터셉터 (`src/lib/apiClient.ts`)

글로벌 레벨에서 자동 처리. 컴포넌트/훅에서 별도 처리 불필요.

| 상태 코드 | 처리 | 전파 여부 |
|-----------|------|----------|
| 410, 419 | 자동 로그아웃 (`logout()`) 후 `Promise.reject`로 전파 | 호출자에서도 수신 가능 |
| 403 | 에러 메시지 표시 안 함 (호출자에서 처리) | `Promise.reject`로 전파 |
| 422 | 유효성 검증 실패 (호출자에서 처리) | `Promise.reject`로 전파 |
| 그 외 | 기본 에러 처리 | `Promise.reject`로 전파 |

> IMPORTANT: 인터셉터를 수정하지 말 것 (수정 확인 필요 구역)

## Layer 2: `useErrorHandler` 훅 — API 에러 처리 표준

> 위치: `src/hooks/useErrorHandler.ts` (에러 처리 기능 구현 시 생성)

API 호출 실패 시 사용자에게 에러를 알리는 **표준 방법**.

### 사용법

```typescript
const { handleError } = useErrorHandler()

const handleSave = async () => {
  try {
    await someApiCall()
    // 성공 처리
  } catch (error) {
    handleError(error)
  }
}
```

### 동작 방식

1. `AxiosError` → `error.response.data.message`를 다이얼로그로 표시
2. 일반 `Error` → `error.message`를 다이얼로그로 표시
3. 알 수 없는 에러 → "서버와의 통신에 실패하였습니다." 표시

### 언제 사용하는가

| 상황 | 사용 여부 |
|------|----------|
| API 호출 후 에러 알림이 필요할 때 | **사용** |
| 폼 저장/삭제/수정 실패 시 | **사용** |
| 조용히 실패해야 할 때 (백그라운드 폴링 등) | 사용 안 함 |
| 에러 시 커스텀 로직이 필요할 때 (재시도, 폴백 등) | 직접 catch 후 커스텀 처리 |

## Layer 3: `ErrorBoundary` — 렌더링 에러 처리

`src/components/common/ErrorBoundary.tsx`에 구현 예정. 라우트 레이아웃에서 감싸서 사용.

### 사용법

```tsx
<ErrorBoundary>
  <ChildComponent />
</ErrorBoundary>

{/* 커스텀 폴백 UI */}
<ErrorBoundary fallback={<CustomErrorUI />}>
  <ChildComponent />
</ErrorBoundary>

{/* 에러 콜백 */}
<ErrorBoundary onError={(error, info) => logToService(error)}>
  <ChildComponent />
</ErrorBoundary>
```

### 언제 사용하는가

- 라우트 최상위에서 페이지 전체 감싸기
- 독립적인 위젯/섹션을 개별적으로 감싸기 (한 섹션 에러가 전체 페이지를 죽이지 않도록)

## 패턴별 코드 예시

### 기본 패턴: API 호출 + 에러 다이얼로그

```typescript
const { handleError } = useErrorHandler()

const handleDelete = async () => {
  try {
    await api.delete(`/admin/notices/${id}`)
    showAlert(t('has-been-deleted'))
  } catch (error) {
    handleError(error)
  }
}
```

### 성공/실패 분기 패턴: 결과에 따른 UI 반영

```typescript
const { handleError } = useErrorHandler()

const handleSave = async () => {
  try {
    const res = await api.post('/admin/notices', payload)
    if (res.data.success) {
      showAlert(t('apply-success'))
      onClose()
    }
  } catch (error) {
    handleError(error)
  }
}
```

### 조용한 실패 패턴: 백그라운드 작업

```typescript
// 초기 데이터 로드 등 — 실패해도 사용자에게 알리지 않아도 되는 경우
try {
  const res = await api.get('/admin/options')
  setOptions(res.data)
} catch {
  // 기본값 유지, 조용히 실패
}
```

### 422 유효성 에러 패턴: 필드별 에러 표시

```typescript
const handleSubmit = async () => {
  try {
    await api.post('/admin/notices', formData)
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 422) {
      // 서버 유효성 에러 → 필드별 에러 메시지 표시
      const errors = error.response.data.errors
      setFieldErrors(errors)
    } else {
      handleError(error)
    }
  }
}
```

## 금지 패턴

```typescript
// BAD: 빈 catch — 에러를 삼키면 디버깅 불가
.catch(() => {})

// BAD: console.error만 — 사용자에게 아무 피드백 없음
catch (error) {
  console.error(error)
}

// BAD: alert() 사용 — 프로젝트는 useConfirmDialog 기반
catch (error) {
  alert('에러가 발생했습니다')
}

// BAD: 인터셉터가 이미 처리하는 에러를 중복 처리
catch (error) {
  if (error.response?.status === 410) {
    logout() // 인터셉터가 이미 처리함!
  }
}
```

## 요약 체크리스트

- [ ] API 호출에 try/catch 또는 .catch() 있는가?
- [ ] 에러 시 `useErrorHandler`의 `handleError(error)` 호출하는가?
- [ ] 422 에러를 별도 처리해야 하는 경우 분기했는가?
- [ ] 조용한 실패가 의도적인 경우 주석으로 명시했는가?
- [ ] `.catch(() => {})` 같은 빈 catch를 사용하지 않았는가?
- [ ] 페이지/위젯 레벨에 ErrorBoundary가 감싸져 있는가?
