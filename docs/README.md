# 프로젝트 문서 인덱스

## 폴더 구조

```
docs/
├── features/         # 기능별 문서 묶음
│   └── <feature>/
│       ├── spec.md       — 기능 명세서
│       ├── design.md     — 설계 문서
│       ├── plan.md       — 구현 계획
│       ├── decision.md   — 기술 결정 (ADR)
│       └── session.md    — 작업 세션 기록
├── decisions/        # 기능 횡단 아키텍처 결정 (ADR)
└── guides/           # 개발 가이드, 컨벤션, 온보딩
```

## 기능별 문서 현황

| 기능 | 폴더 | spec | design | plan | decision | session |
| ---- | ---- | :--: | :----: | :--: | :------: | :-----: |
| (초기화 예정) | — | — | — | — | — | — |

## ADR (아키텍처 결정 기록)

| ADR | 제목 |
| --- | ---- |
| 001 | 상태 관리 — Jotai |
| 002 | 라우팅 — TanStack Router |
| 003 | UI 컴포넌트 — shadcn/ui + Radix |
| 004 | 스타일링 — Tailwind CSS v4 |
| 005 | HTTP 클라이언트 — Axios + 인터셉터 |
| 006 | 빌드 도구 — Vite |
| 007 | 테스트 전략 — Vitest + Playwright + MSW |
| 008 | 날짜 라이브러리 — date-fns |
| 009 | 국제화 — i18next |
| 010 | 배포 — S3 + CloudFront |

## 가이드

| 파일 | 설명 |
| ---- | ---- |
| `guides/code-conventions.md` | 코드 컨벤션 종합 가이드 |
