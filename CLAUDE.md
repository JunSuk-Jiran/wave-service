# Wave Service 내부 지원 페이지 (wave-support-admin)

웨이브 서비스 지원팀을 위한 내부 관리 도구. 회사/사용자/에이전트 관리 및 원격 제어 기능 제공.

## 명령어

```bash
npm run dev          # 개발 서버 (Vite)
npm run build        # tsc -b && vite build
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test         # Vitest
npm run preview      # 빌드 결과 미리보기
```

## Git 워크플로우

- 메인 브랜치: `main`
- 브랜치 네이밍: `Feat/<기능>`, `Fix/<버그>`, `Chore/<작업>`
- 커밋 메시지: 한국어, `<브랜치명> <변경 요약>` 형식
- PR 전 `npm run build` 필수

## 경로 별칭

`@/*` → `src/*`

## 코드 스타일

- Prettier: single quotes, no semicolons, trailing commas
- ESLint: 프로젝트 설정 따름
- import 순서: Prettier 자동 정렬 (수동 변경 금지)

## 기술 스택

| 영역 | 기술 |
|------|------|
| 프레임워크 | React 19 |
| 빌드 도구 | Vite |
| 라우팅 | TanStack Router (파일 기반) |
| 상태 관리 | Jotai |
| UI 컴포넌트 | shadcn/ui + Radix |
| 스타일링 | Tailwind CSS v4 |
| HTTP 클라이언트 | Axios + 인터셉터 |
| 테스트 | Vitest + Playwright + MSW |
| 날짜 | date-fns |
| 국제화 | i18next |

## 아키텍처 / 파일 구조

```
src/
├── atoms/          # Jotai 전역 상태 (도메인별 파일)
├── components/     # 도메인별 컴포넌트
│   └── <도메인>/
│       ├── components/
│       ├── hooks/
│       ├── types/
│       └── constants/
├── components/ui/  # shadcn/ui (수정 가능 — 아래 공용 컴포넌트 수정 규칙 참고)
├── hooks/          # 공유 훅
├── lib/            # apiClient, 설정
├── routes/         # TanStack Router 파일 기반 라우트
├── services/       # API 서비스 함수
├── types/          # 공유 타입
├── utils/          # 순수 유틸리티 함수
├── constants/      # 공유 상수
└── locales/        # i18n (ko.json, en.json, ja.json)
```

## 코딩 가이드

코딩 상세 규칙은 `.claude/skills/` 자동 참조:
- 컴포넌트: `component-guide.md`
- 훅: `hook-guide.md`
- 모달: `modal-guide.md`
- 주석: `comment-guide.md`
- 에러 처리: `error-handling-guide.md`

## shadcn/ui · 공용 컴포넌트 수정 규칙

- `src/components/ui/` 및 공용 컴포넌트는 필요 시 직접 수정 가능
- 수정 시 해당 컴포넌트를 사용하는 **모든 곳**을 확인하고, 영향 범위를 파악할 것
- 수정 후 연관된 기능이 정상 동작하는지 빌드 및 테스트까지 완료할 것

## 의존성 규칙

- 새 패키지 설치 전 반드시 확인 요청
- lodash 대신 네이티브 메서드 우선
- moment.js 금지 → date-fns 사용

## 수정 확인 필요 구역

다음 파일 수정 시 반드시 사전 확인:
- `.env*` — 환경 변수
- `src/lib/apiClient.ts` — Axios 인터셉터 (Layer 1 에러 처리)
- `src/routes/__root.tsx` — 루트 레이아웃 + 프리로드
- `vite.config.ts` — 빌드 설정

## 배포

- 정적 빌드 → S3 + CloudFront (AWS)
- 환경별 S3 버킷으로 배포

## 작업 완료 기준

1. `npm run build` 통과
2. `npm run lint` 통과
3. `npm run typecheck` 통과 (선택)
4. 기능 정상 동작 확인

## 도메인 용어

- 비즈니스 용어가 불명확할 때 `docs/glossary.md` 참조 (용어집 필요 시 생성)

## 문서 라우팅 규칙

| 트리거 | 대상 파일 |
|--------|----------|
| 기능 명세 | `docs/features/<feature>/spec.md` |
| 설계 문서 | `docs/features/<feature>/design.md` |
| 구현 계획 | `docs/features/<feature>/plan.md` |
| 기술 결정 | `docs/features/<feature>/decision.md` |
| 기능 횡단 ADR | `docs/decisions/NNN-<title>.md` |
| 개발 가이드 | `docs/guides/<topic>-guide.md` |
