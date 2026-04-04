---
name: comment-guide
description: TSX/TS 파일에 주석 추가, 수정, guard return 주석, JSX 내부 주석({/* */}), 블록 주석(@param) 작성 시 참조. 새 컴포넌트/훅/유틸 함수 작성 시에도 주석 패턴을 확인할 것.
---

# 주석 규칙

## TSX 파일

// 주석만 사용 (/* */ 블록 주석 금지)

> TSX에서 블록 주석을 쓰면 JSX 내부의 `{/* */}` 패턴과 혼동되고, 코드베이스 전체의 주석 스타일 일관성이 깨진다.

```tsx
// TSX return 내부: 기능 단위로 JSX 주석
return (
  <div>
    {/* 검색 필터 영역 */}
    <SearchFilter />

    {/* 테이블 영역 */}
    <DataTable />

    {/* 페이지네이션 */}
    <Pagination />
  </div>
)
```

## TS 유틸리티/훅 함수

블록 주석 사용

```ts
/* IP 주소 유효성 검증
 * @param ip - 검증할 IP 문자열
 * @returns 유효한 IP인지 여부
 */
const validateIp = (ip: string): boolean => { ... }
```

## 기타

- Guard return 위에 사유 주석 작성 — early return의 의도가 명확하지 않으면 후임자가 조건을 바꾸거나 삭제할 위험이 있다
- 주석은 WHY를 설명 (WHAT 아님) — 코드 자체가 WHAT을 이미 표현하므로, WHAT 주석은 코드와 동기화 부담만 늘린다
