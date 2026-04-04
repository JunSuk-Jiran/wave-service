---
name: convention-check
description: 프로젝트 컨벤션 체크. any 타입 사용, import 순서, shadcn/ui 중복 구현, Golden Reference 패턴, Props 위치 등 코드 컨벤션 위반을 검증. 코드 리뷰 요청, PR 생성 전 점검, 작업 완료 확인 시 반드시 실행할 것.
user-invokable: true
---

# 컨벤션 체크

변경된 파일이 Wave Service 내부 지원 페이지 프로젝트 컨벤션을 준수하는지 검증합니다.
상세 규칙은 `CLAUDE.md` 및 `.claude/skills/` 내 가이드를 참조합니다.

## 사용법

```
/convention-check
```

실행 흐름: `git diff`로 변경 파일 감지 → 체크리스트 자동 검증 → 결과 보고

코드 리뷰 요청 시 자동 트리거됩니다.

---

## 체크리스트

변경된 파일 각각에 대해 아래 항목을 순서대로 확인합니다.

### CRITICAL — 반드시 수정

- [ ] **`: any` 타입 사용 여부** — 0건이어야 함. `unknown` 또는 구체적 타입으로 교체
- [ ] **CommonJS `require()` 사용 여부** — ES modules(`import`/`export`)만 허용
- [ ] **수정 확인 필요 구역 무단 변경** — 아래 파일은 사용자 확인 없이 수정 불가:
  - `.env*` (환경 설정)
  - `src/lib/apiClient.ts` (전역 인증/에러 처리 인터셉터)
  - `vite.config.ts`, `vitest.config.ts` (빌드/테스트 인프라)

### WARNING — 컨벤션 불일치

- [ ] **import 순서 수동 변경 여부** — Prettier가 자동 정렬함. Claude는 import 추가/제거만 하고 순서는 변경하지 않음
- [ ] **새 공통 컴포넌트 중복 생성** — `src/components/common/`에 이미 존재하는지 확인 후 생성
- [ ] **shadcn/ui 컴포넌트 직접 구현** — `src/components/ui/`에서 먼저 확인, 없으면 `npx shadcn@latest add <컴포넌트>` 사용
- [ ] **에러 처리 금지 패턴** — `.catch(() => {})` 또는 `catch (e) { console.error(e) }`만 있는 경우 → `useErrorHandler` 사용
- [ ] **상수 인라인 정의** — 컴포넌트 내부 매직 넘버/문자열 → 도메인 `constants/` 파일로 이동
- [ ] **새 npm 패키지 추가** — 기존 의존성(`date-fns`, `axios`, `jotai` 등)으로 해결 가능한지 먼저 검토. 추가 시 사용자 확인 필수
- [ ] **moment.js 신규 사용** — 날짜 처리 표준은 `date-fns`. 레거시 코드 수정 시에도 `date-fns`로 작성
- [ ] **테스트 파일 위치** — `tests/` 하위에만 작성. `src/` 내부 테스트 파일 금지

### WARNING — 파일 구조

- [ ] **도메인 구조 준수** — 새 기능은 도메인별 폴더 구조를 따름
  - 도메인 내 `components/`, `hooks/`, `types/`, `constants/` 하위 폴더
  - 서비스 함수는 `src/services/`에 도메인별 분리
- [ ] **Props 타입 위치** — Props 인터페이스는 컴포넌트 파일 상단에 선언. 별도 파일로 분리하지 않음
- [ ] **훅 파일 확장자** — JSX 반환 없으면 `.ts`, JSX가 필요한 경우 훅이 아닌 `.tsx` 컴포넌트로 분리
- [ ] **유틸 함수 위치** — 순수 함수는 훅 파일 내 private 선언보다 `src/utils/`로 추출 선호

### INFO — 개선 제안

- [ ] **i18n 키 3개 언어 동시 추가** — `ko.json` 추가 시 `en.json`, `ja.json`에도 동일 키 추가. 공통 키(`confirm`, `cancel`, `save` 등) 재사용 가능한지 먼저 확인
- [ ] **컴포넌트 내부 코드 순서** — `상수/타입 → state/hook → 파생값(useMemo) → 핸들러 → effect → JSX`
- [ ] **변수 선언 순서** — `React 제공 변수(useParams 등) → Jotai 변수(useAtom) → 일반 state(useState)`
- [ ] **주석 패턴** — TSX: `//` 라인 주석, JSX 내부: `{/* */}`. TS 유틸/훅: 블록 주석(`/* @param ... */`). 주석은 WHY 중심
- [ ] **Guard return 주석** — early return 위에 이유 설명 주석 필수
- [ ] **타입 주석** — 타입 정의에 용도/맥락 주석 추가
- [ ] **API 타입 추측 금지** — API 서버 소스 코드 또는 API 문서 직접 확인
- [ ] **모달 패턴** — `useModal` + `useModalDelayUnmount` 페어링. 3개 이상은 `useModalWithMount` 합성 훅 사용

---

## 결과 보고 형식

```
## 컨벤션 체크 결과

### CRITICAL (N건)
- `src/foo/Bar.tsx:12` — `: any` 타입 사용. `unknown` 또는 구체적 타입으로 교체 필요

### WARNING (N건)
- `src/foo/Bar.tsx` — import 순서가 수동으로 변경됨. Prettier 자동 정렬에 맡길 것

### INFO (N건)
- `src/foo/Bar.tsx` — ko.json에 키 추가됐으나 en.json, ja.json 미반영

### 통과
- CRITICAL 0건, WARNING 0건이면 "컨벤션 통과" 선언
```

CRITICAL이 1건 이상이면 수정 전 완료 불가입니다.

---

## 참고

- 전체 컨벤션: `CLAUDE.md`
- 컴포넌트 규칙: `.claude/skills/component-guide.md`
- 에러 처리: `.claude/skills/error-handling-guide.md`
- 모달 패턴: `.claude/skills/modal-guide.md`
- 훅 규칙: `.claude/skills/hook-guide.md`
