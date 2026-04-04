---
name: i18n-sync
description: ko.json/en.json/ja.json 번역 키 동기화 검사. t() 키 추가, locale 파일 수정, 번역 누락 확인, 키 네이밍(kebab-case) 검증 시 참조. 새 번역 키를 추가하거나 i18n 관련 버그를 수정할 때 반드시 확인할 것.
user-invokable: true
---

# i18n 동기화 검사

## 개요

`src/locales/ko.json`, `src/locales/en.json`, `src/locales/ja.json` 3개 파일의 키를 비교하여
누락 키를 감지하고 수정 방향을 제시한다.

현재 구조: flat key, 네임스페이스 없음.

---

## 실행 방법

```
/i18n-sync
```

실행 흐름:
1. Read 도구로 3개 locale 파일 병렬 로드
2. 각 파일의 키 목록 추출 및 집합 비교
3. 누락 키 / 네이밍 위반 키 보고
4. 수정 제안 출력

---

## 검사 항목

### 1. 파일 간 키 누락

| 검사 | 설명 |
|------|------|
| ko에 있고 en/ja에 없는 키 | 신규 추가 후 번역 누락 |
| en/ja에 있고 ko에 없는 키 | 역방향 누락 (비정상 케이스) |

비교 기준: **ko.json을 source of truth**로 사용한다.

### 2. 코드 사용 키 누락

`src/` 내 `t('...')` / `t("...")` 패턴을 검색하여 locale 파일에 없는 키를 감지한다.

```bash
# Grep 패턴 예시 (Claude가 내부적으로 사용)
t\(['"`]([a-z0-9][\w\-]+)['"`]\)
```

### 3. 키 네이밍 규칙 위반

kebab-case가 아닌 키를 탐지한다. 단, 현재 파일에 레거시 예외가 존재함:

**허용 예외 패턴** (레거시, 신규 추가 금지):
- `snake_case`: `created_at`, `terminated_due_to_inactivity`, `webhook_setting_info_1` 등
- 한국어 키: `"공통"`, `"메인메뉴"` 등 섹션 구분자 (주석 목적)

**신규 키는 반드시 kebab-case:**
```
올바름: notice-registered, policy-usage, archive-setting-error-1
잘못됨: noticeRegistered, PolicyUsage, archiveSettingError
```

---

## 도메인 prefix 규칙

| 도메인 | prefix 예시 |
|--------|-------------|
| 회사 | `company-` |
| 사용자 | `user-` |
| 에이전트 | `agent-` |
| 원격 제어 | `remote-` |
| 접속 이력 | `access-` |
| 검증 | `validation-` |
| 공통 | prefix 없음 (`confirm`, `cancel`, `save`, `close` 등) |

---

## 자동 수정 옵션

누락 키 발견 시 Claude에게 자동 수정을 요청할 수 있다:

**빈 값 + TODO 표시로 추가:**
```json
"new-key": "TODO: translate"
```

수정 시 주의사항:
- 키 삽입 위치: 동일 도메인 섹션 마지막에 추가
- ko.json 기준으로 en.json / ja.json에 동일 키 추가
- 값은 `"TODO: translate"` 으로 설정 (빈 문자열 금지 — 런타임 fallback 방지)

---

## 보고 형식

```
## i18n 동기화 검사 결과

### 파일 키 수
- ko.json: N개
- en.json: N개
- ja.json: N개

### 누락 키
#### ko → en 누락 (N개)
- `key-name`

#### ko → ja 누락 (N개)
- `key-name`

#### 역방향 누락 (en/ja → ko)
없음 / 있으면 목록

### 코드 사용 키 중 locale 미등록 (N개)
- `key-name` (발견 위치: src/components/...)

### 네이밍 규칙 위반 (신규 키 대상)
없음 / 있으면 목록

### 수정 제안
[자동 수정 여부 확인 또는 수동 수정 가이드]
```

---

## 검사 스크립트 (참고용)

Claude가 내부적으로 수행하는 비교 로직:

```js
const ko = Object.keys(koJson)
const en = Object.keys(enJson)
const ja = Object.keys(jaJson)

const missingInEn = ko.filter(k => !en.includes(k))
const missingInJa = ko.filter(k => !ja.includes(k))
const extraInEn   = en.filter(k => !ko.includes(k))
const extraInJa   = ja.filter(k => !ko.includes(k))

// 네이밍 위반: 신규 키 판별은 git diff 기준
const LEGACY_EXCEPTIONS = /^[가-힣]|_/  // 한글 섹션 구분자, snake_case 레거시
const newKeys = /* git diff --name-only HEAD 기준 신규 추가 키 */
const violations = newKeys.filter(k => !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(k))
```

---

## 자동 트리거 조건

다음 작업 중 이 스킬을 자동 참조한다:

- 신규 번역 키 추가 요청
- `src/locales/*.json` 파일 수정
- 컴포넌트에서 `t('...')` 사용 추가
- i18n 관련 버그 리포트
