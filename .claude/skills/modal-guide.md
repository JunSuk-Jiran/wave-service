---
name: modal-guide
description: 모달, Dialog, Sheet, 팝업 생성, useModal/useModalDelayUnmount/useModalWithMount 훅 사용, 모달 열기/닫기 상태 관리, 조건부 렌더링 패턴 작업 시 참조. 모달이나 다이얼로그 관련 코드를 작성할 때 반드시 확인할 것.
---

# 모달 규칙

## 훅 위치 (구현 필요)

- `src/hooks/use-modal.ts` — 제네릭 모달 상태 관리 훅 (모달 기능 구현 시 생성)
- `src/hooks/use-modal-delay-unmount.ts` — 애니메이션 완료 후 언마운트 훅 (모달 기능 구현 시 생성)

## 기본 패턴

`useModal` 선언 바로 아래에 반드시 `useModalDelayUnmount` 페어링

> 이 페어링이 필요한 이유: `visible`이 `false`가 되는 순간 바로 언마운트하면 닫기 애니메이션이 잘리고, 모달 내부 데이터(`data`)가 즉시 `null`이 되어 깜빡임이 발생한다. `useModalDelayUnmount`가 100ms 지연을 줘서 애니메이션 완료 후 안전하게 언마운트한다.

```ts
import { useModal } from '@/hooks/use-modal'
import { useModalDelayUnmount } from '@/hooks/use-modal-delay-unmount'

const deleteModal = useModal<WebhookData>()
const deleteModalMount = useModalDelayUnmount(deleteModal.visible)
```

### 사용법

```tsx
// 열기
deleteModal.open('create')              // 생성 모드
deleteModal.open('edit', selectedItem)  // 수정 모드 (데이터 전달)

// 닫기
deleteModal.close()  // visible=false → 100ms 후 data=null 자동 정리

// JSX에서 조건부 렌더링
{deleteModalMount && (
  <DeleteDialog
    visible={deleteModal.visible}
    data={deleteModal.data}
    onClose={deleteModal.close}
  />
)}
```

## useModal 반환값

| 속성 | 타입 | 설명 |
|------|------|------|
| `visible` | `boolean` | 모달 표시 여부 |
| `data` | `T \| null` | 모달에 전달할 데이터 |
| `type` | `string` | 모달 유형 (`'create'` \| `'edit'`) |
| `open` | `(type?, data?) => void` | 모달 열기 |
| `close` | `() => void` | 모달 닫기 (100ms 후 data 자동 정리) |

## 3개 이상일 때

`useModalWithMount` 합성 훅으로 보일러플레이트 축소 — 모달 3개 이상이면 `useModal` + `useModalDelayUnmount` 페어를 매번 반복하게 되고, 페어링 누락 실수가 나기 쉽다.

```ts
// src/hooks/use-modal-with-mount.ts
import { useModal } from './use-modal'
import { useModalDelayUnmount } from './use-modal-delay-unmount'

const useModalWithMount = <T>() => {
  const modal = useModal<T>()
  const mount = useModalDelayUnmount(modal.visible)
  return { ...modal, mount }
}
```

## shadcn Dialog/Sheet 연동

```tsx
<Dialog open={modal.visible} onOpenChange={(open) => !open && modal.close()}>
  <DialogContent>
    {modal.data && <EditForm data={modal.data} />}
  </DialogContent>
</Dialog>
```
