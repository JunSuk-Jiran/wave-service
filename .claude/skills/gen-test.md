---
name: gen-test
description: 테스트 자동 생성. Vitest unit/integration 테스트, Playwright E2E 테스트, MSW 핸들러, mock 데이터 팩토리 작성 시 참조. 소스 파일 경로를 지정하면 레이어(unit/integration/E2E)를 자동 판단하여 테스트를 생성한다. "테스트 작성", "테스트 만들어", "TDD", "단위 테스트", "E2E" 언급 시에도 확인할 것.
user-invokable: true
---

# gen-test — 테스트 자동 생성

> **IMPORTANT**: 테스트 작성 전 반드시 `docs/guides/testing-guide.md`를 참조할 것. 이 스킬은 요약본이다.

## 트리거 조건

- `/gen-test <파일경로>` 명령 호출 시
- "테스트 작성", "테스트 만들어", "TDD", "단위 테스트", "통합 테스트", "E2E 테스트" 언급 시

---

## 1. 레이어 판단 기준

| 대상 | 레이어 | 위치 |
|------|--------|------|
| `src/utils/*` 순수 함수 | unit | `tests/unit/utils/` |
| 도메인 utils (dateFormat, fileValidation 등) | unit | `tests/unit/<domain>/` |
| Jotai 아톰 파생값 | unit | `tests/unit/<domain>/` |
| 훅 (상태 + API 호출) | integration | `tests/integration/<domain>/` |
| 컴포넌트 (폼, 모달, 테이블, Layout) | integration | `tests/integration/<domain>/` |
| 페이지 이동 + 전체 CRUD 플로우 | e2e | `tests/e2e/<domain>/` |

**판단 순서**: 소스 파일 경로 확인 → 외부 의존성 유무 확인 → 레이어 결정

---

## 2. 워크플로우

```
1. 소스 파일 읽기 — 함수 시그니처, 컴포넌트 Props, 훅 반환값 파악
2. 레이어 결정 (위 기준표)
3. 기존 테스트 확인 — tests/ 하위에 이미 있는지 Glob으로 탐색
4. MSW 핸들러 확인 — integration 테스트라면 tests/mocks/handlers/ 확인
5. 테스트 파일 생성
6. 실행 확인:
   - unit/integration: npx vitest run <경로>
   - E2E: npm run test:e2e
```

---

## 3. 패턴별 템플릿

### 3.1 Unit 테스트

```ts
// tests/unit/<domain>/<module>.test.ts
import { targetFunction } from '@/<path>'

describe('<모듈명>', () => {
  describe('<기능 그룹>', () => {
    it('<입력 조건>이면 <기대 결과>이다', () => {
      const result = targetFunction(input)
      expect(result).toEqual(expected)
    })
  })
})
```

**규칙**:
- 외부 의존성 없음 — `vi.mock` 최소화
- `describe` 중첩으로 케이스 그룹화
- 경계값, 빈값, 정상값 모두 커버

### 3.2 Integration 테스트 — 컴포넌트

```tsx
// tests/integration/<domain>/<Component>.test.tsx
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { render } from '../../helpers/render'
import TargetComponent from '@/<path>'
import { someAtom } from '@/atoms/<atom>'
import { createMockData } from '../../mocks/data/<domain>'

// 항상 모킹할 것
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

// TanStack Router 사용 컴포넌트라면
vi.mock('@tanstack/react-router', () => ({
  useNavigate: () => vi.fn(),
  useParams: () => ({}),
  useSearch: () => ({}),
  Link: ({ children }: any) => children,
}))

// Radix UI / shadcn 모달 사용 시 (Portal이 happy-dom에서 동작 안 함)
vi.mock('@/components/ui/dialog', () => ({
  Dialog: ({ open, children, onOpenChange }: any) =>
    open ? <div role="dialog">{children}</div> : null,
  DialogContent: ({ children }: any) => <div>{children}</div>,
  DialogHeader: ({ children }: any) => <div>{children}</div>,
  DialogTitle: ({ children }: any) => <h2>{children}</h2>,
  DialogFooter: ({ children }: any) => <div>{children}</div>,
}))

describe('<컴포넌트명>', () => {
  describe('초기 렌더링', () => {
    it('<요소>가 표시된다', async () => {
      render(<TargetComponent />, {
        initialValues: [[someAtom, createMockData()]],
      })
      await waitFor(() => {
        expect(screen.getByRole('<role>')).toBeInTheDocument()
      })
    })
  })

  describe('사용자 인터랙션', () => {
    it('<액션> 시 <결과>가 된다', async () => {
      const { user } = render(<TargetComponent />, {
        initialValues: [[someAtom, createMockData()]],
      })
      await user.click(screen.getByRole('button', { name: /<텍스트>/ }))
      await waitFor(() => {
        expect(screen.getByRole('dialog')).toBeInTheDocument()
      })
    })
  })
})
```

### 3.3 Integration 테스트 — 훅 (Jotai)

```tsx
// tests/integration/<domain>/<hook>.test.tsx
import { createElement } from 'react'
import { renderHook, waitFor } from '@testing-library/react'
import { Provider, createStore } from 'jotai'
import { describe, expect, it } from 'vitest'
import { useTargetHook } from '@/<path>'

const createWrapper = () => {
  const store = createStore()

  return ({ children }: { children: React.ReactNode }) =>
    createElement(Provider, { store }, children)
}

describe('useTargetHook', () => {
  it('초기 상태가 올바르다', async () => {
    const { result } = renderHook(() => useTargetHook(), { wrapper: createWrapper() })
    expect(result.current.<field>).toBe(<expected>)
  })

  it('API 데이터 로드 후 상태가 갱신된다', async () => {
    const { result } = renderHook(() => useTargetHook(), { wrapper: createWrapper() })
    await waitFor(() => {
      expect(result.current.<data>).toHaveLength(<n>)
    })
  })
})
```

### 3.4 E2E 테스트

```ts
// tests/e2e/<domain>/<flow>.spec.ts
import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

// 데이터 로드 완료 대기 헬퍼
async function waitForDataLoaded(page: Page) {
  // 패턴 A: empty state row 없는 테이블 — data-testid 사용
  await expect(page.getByTestId('<table-testid>')).toBeVisible({ timeout: 15000 })
  // 패턴 B: empty state row 있는 테이블
  // await expect(page.locator('table tbody tr').first()).toBeVisible({ timeout: 15000 })
}

// 실제 데이터 존재 여부 확인 헬퍼
async function hasData(page: Page): Promise<boolean> {
  await waitForDataLoaded(page)
  return (await page.locator('table tbody tr').count()) > 0
}

test.describe('<도메인> - <시나리오>', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/<route>')
    await waitForDataLoaded(page)
  })

  test('<기능>이 표시된다', async ({ page }) => {
    await expect(page.getByRole('<role>')).toBeVisible()
  })

  test('데이터 의존 테스트', async ({ page }) => {
    // 데이터가 없으면 SKIPPED로 표시 (0 assertion 통과 금지)
    if (!(await hasData(page))) {
      test.skip()
      return
    }
    const row = page.locator('table tbody tr').first()
    await expect(row).toBeVisible()
  })
})
```

---

## 4. 프로젝트 규칙 (IMPORTANT)

### 절대 지켜야 할 것

- **모든 테스트는 `tests/` 하위에만 작성** — `src/` 내부 금지
- **E2E는 API 모킹 금지** — `page.route()` 사용 금지, 실제 OAuth + storageState 사용
- **E2E baseURL은 `http://localhost` (포트 80)** — OAuth 서버가 URL 전체를 체크
- **프로덕션 코드를 import하여 테스트** — 로컬 복사본/mock 팩토리 테스트 금지

### MSW 핸들러 작성 위치

```ts
// tests/mocks/handlers/<domain>.ts — 도메인별 분리
import { http, HttpResponse } from 'msw'

const BASE = '/api'

export const <domain>Handlers = [
  http.get(`${BASE}/<resource>`, () =>
    HttpResponse.json({ data: mockData })
  ),
]
```

`tests/mocks/server.ts`에 핸들러 등록 후 사용.

### Mock 데이터 팩토리 패턴

```ts
// tests/mocks/data/<domain>.ts
import type { SomeType } from '@/types/<domain>'

export const createMock<Type> = (overrides: Partial<SomeType> = {}): SomeType => ({
  id: 1,
  // 기본값...
  ...overrides,
})
```

### 셀렉터 우선순위

```ts
// 허용 (우선순위 순)
getByRole('button', { name: /저장/ })   // 1. 역할 + 이름
getByLabelText('이메일')                  // 2. 접근성 레이블
getByText('변경사항이 없습니다')           // 3. 보이는 텍스트
getByTestId('...')                       // 4. E2E 전용 (식별 불가 요소만)

// 금지
querySelector('.btn-primary')            // CSS 클래스
container.firstChild                     // DOM 구조 의존
```

---

## 5. 안티패턴 체크리스트 (작성 후 반드시 확인)

- [ ] 0 assertion 통과 경로가 없는가? — `if (!data) return` 대신 `test.skip()` 사용
- [ ] `.catch(() => false)` 같은 에러 삼킴이 없는가?
- [ ] 동어반복 assertion이 없는가? — `toBeGreaterThanOrEqual(0)`, `toBeDefined()`
- [ ] E2E에서 `page.route()` API 모킹을 사용하지 않는가?
- [ ] 셀렉터가 CSS 클래스/DOM 구조에 의존하지 않는가?
- [ ] 프로덕션 코드를 직접 import하는가? (로컬 복사본 금지)
- [ ] `if (element)` 가드 뒤에 assertion이 있는가?

---

## 6. 사용 예시

```
/gen-test src/utils/format.ts
→ tests/unit/utils/format.test.ts

/gen-test src/components/company/CompanyList.tsx
→ tests/integration/company/CompanyList.test.tsx

/gen-test src/components/agent
→ tests/integration/agent/AgentStatusTable.test.tsx (통합)
→ tests/e2e/agent/agent-management.spec.ts (E2E)
```

---

## 7. 테스트 완료 후 필수 작업

```bash
# unit/integration 검증
npx vitest run <생성된 테스트 파일 경로>

# 타입/린트
npm run typecheck && npm run lint
```

