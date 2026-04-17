# Statistics Dashboard UI/UX 전면 개선 계획서

> 작성일: 2026-04-08
> 대상: `src/components/statistics/` 전체 + `src/components/company/CompanyStatsTab.tsx`

---

## 1. 현황 분석 (사용자 피드백 + 감사 결과)

### 사용자가 직접 지적한 문제

| # | 문제 | 심각도 | 대상 파일 |
|---|------|--------|----------|
| U-1 | 차트 범례(Legend)가 너무 크고 조잡함 | HIGH | TrendSection.tsx |
| U-2 | 차트 라인 색상이 너무 쨍함 | HIGH | constants.ts (`METRIC_COLORS`) |
| U-3 | 차트 클릭 시 외곽선(outline) 나옴 | HIGH | TrendSection.tsx, OsSection.tsx |
| U-4 | 지표별 랭킹 UI가 너무 조잡함 | HIGH | RankingSection.tsx |
| U-5 | OS 분포 — 각 에이전트별 몇 %인지 모름 | HIGH | OsSection.tsx |
| U-6 | OS 분포 — 툴팁 배경색 없어서 뒷배경 보임 | HIGH | OsSection.tsx |
| U-7 | OS 분포 — 기간 변경 시 중앙수치만 남고 차트 늦게 그려짐 | HIGH | OsSection.tsx |
| U-8 | DateRangePicker — 시작일/종료일 따로 선택 불편 | HIGH | DateRangePicker.tsx |
| U-9 | 캘린더 — 글자와 좌우 화살표 겹침 | HIGH | Calendar.tsx (classNames) |
| U-10 | 전체적으로 조잡한 UI | HIGH | 전체 |

### 감사에서 추가 발견된 문제

| # | 문제 | 심각도 | 대상 파일 |
|---|------|--------|----------|
| A-1 | KPI 카드 시각적 위계 없음 (17개 동일 크기/색상) | HIGH | KpiSection.tsx |
| A-2 | 그룹 라벨이 카드 라벨과 시각적으로 구분 안 됨 | MEDIUM | KpiSection.tsx |
| A-3 | FluctuationBadge 디자인 불일치 (KPI vs CompanyStatsTab) | MEDIUM | KpiSection.tsx, CompanyStatsTab.tsx |
| A-4 | TrendSection 헤더 — 1280px에서 제목+탭+DatePicker 겹침 | MEDIUM | TrendSection.tsx |
| A-5 | TrendSection Tooltip에 날짜 없이 숫자만 표시 | MEDIUM | TrendSection.tsx |
| A-6 | 에러 상태 — 빨간 텍스트 한 줄, retry 없음 | LOW | 전체 |
| A-7 | OS 분포 — 차트 클릭 가능하다는 힌트 없음 | LOW | OsSection.tsx |

---

## 2. 디자인 시스템 기준

> ui-ux-pro-max `Data-Dense Dashboard` 스타일 기반

| 항목 | 값 |
|------|----|
| 스타일 | Data-Dense Dashboard — 최대 데이터 가시성, 최소 패딩 |
| 색상 팔레트 | Muted/Pastel 톤 (쨍한 색 → 부드러운 색) |
| 차트 색상 | opacity 0.7~0.8, hover 시 1.0 |
| 카드 | `rounded-xl`, subtle shadow, 좌측 accent bar |
| 인터랙션 | `transition-colors duration-200`, `cursor-pointer` |
| 타이포 | 값: `text-2xl font-bold` / 라벨: `text-xs text-slate-500` |
| 로딩 | 이전 데이터 유지 + opacity 감소, skeleton 최소화 |

---

## 3. 단계별 구현 계획

### Phase 1: 공통 컴포넌트 + KPI 카드 (구조적 기반)

**목표**: 재사용 컴포넌트 추출, KPI 시각 위계 확립

#### Step 1-1. FluctuationBadge 공유 컴포넌트 추출
- **파일**: `src/components/statistics/FluctuationBadge.tsx` (신규)
- **변경**: KpiSection.tsx에서 FluctuationBadge 분리
- **작업**:
  - Lucide 아이콘 사용 통일 (ArrowUp, ArrowDown, Minus)
  - `rounded-full` 통일 (현재 KPI는 `rounded`, CompanyStatsTab는 `rounded-full`)
  - CompanyStatsTab.tsx에서 인라인 badge 코드 → `<FluctuationBadge />` 교체

#### Step 1-2. KPI 카드 시각 위계 개선
- **파일**: KpiSection.tsx
- **작업**:
  - 좌측 accent bar 추가: `border-l-[3px]` + 메트릭별 컬러
  - 값 크기 증가: `text-xl` → `text-2xl font-bold`
  - 카드 hover: `hover:shadow-md transition-shadow duration-200`
  - 전체 값에 `title={value.toLocaleString()}` 추가 (축약 수치 hover 시 원본 표시)

#### Step 1-3. 그룹 라벨 divider 스타일
- **파일**: KpiSection.tsx
- **작업**:
  - 기존: `<h2 className="text-sm font-semibold uppercase">` (카드 라벨과 구분 안 됨)
  - 변경: flex divider 스타일 — 라벨 텍스트 + 우측 가로선(`h-px bg-slate-200 flex-1`)

#### Step 1-4. KPI accent bar용 색상 매핑 추가
- **파일**: constants.ts
- **작업**:
  - `KPI_ACCENT_COLORS: Record<string, string>` 추가
  - 각 metric에 부드러운 톤의 좌측 border 색상 지정
  - core(blue계열), communication(violet계열), content(amber계열), storage(emerald계열)

**검증**: `npm run build` 통과

---

### Phase 2: 차트 가독성 (TrendSection + OsSection)

**목표**: 차트 색상 완화, 범례 축소, Tooltip 개선, 로딩 UX 개선

#### Step 2-1. 차트 라인 색상 완화
- **파일**: constants.ts (`METRIC_COLORS`)
- **작업**:
  - 현재 쨍한 색상 → muted 톤으로 교체
  - 예시: `#3b82f6` → `#93b5f6`, `#ef4444` → `#f09090`
  - opacity 기본 0.8, hover 시 1.0 강조
  - 색상 간 충분한 구분 유지 (접근성)

#### Step 2-2. TrendSection 범례 축소 + 클릭 outline 제거
- **파일**: TrendSection.tsx
- **작업**:
  - `<Legend>` → `wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}` 적용
  - `iconSize={8}` 으로 아이콘 크기 축소
  - 차트 `<LineChart>` 클릭 시 outline 제거:
    ```
    <LineChart style={{ outline: 'none' }} ...>
    ```
  - `<Line>` 에 `activeDot={{ r: 4, stroke: 'none' }}` 추가 (hover 시 작은 점, 외곽선 없음)
  - 각 Line에 `strokeWidth={1.5}` (2 → 1.5로 미세하게 줄임)

#### Step 2-3. TrendSection Tooltip에 날짜 라벨 추가
- **파일**: TrendSection.tsx
- **작업**:
  - `<Tooltip>` 에 `labelFormatter` 추가:
    ```tsx
    labelFormatter={(label) => format(new Date(label as string), 'yyyy년 MM월 dd일')}
    ```
  - Tooltip `contentStyle` 커스터마이징:
    ```tsx
    contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
    ```

#### Step 2-4. TrendSection 헤더 반응형 래핑
- **파일**: TrendSection.tsx
- **작업**:
  - 기존: `flex items-center justify-between gap-4` (한 줄)
  - 변경: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`
  - 그룹 탭 + DatePicker를 `flex-wrap gap-2`로 감싸기

#### Step 2-5. TrendSection 기간 유형 배지 표시
- **파일**: TrendSection.tsx
- **작업**:
  - 제목 옆에 자동 계산된 기간 유형(일별/주별/월별) 배지 표시
  - `<span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">`
  - i18n 키 추가: `statistics-period-daily`, `statistics-period-weekly`, `statistics-period-monthly`

#### Step 2-6. TrendSection CartesianGrid 추가
- **파일**: TrendSection.tsx
- **작업**:
  - `<CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />` 추가
  - recharts import에 `CartesianGrid` 추가

#### Step 2-7. OsSection 퍼센티지 표시 + 범례 추가
- **파일**: OsSection.tsx
- **작업**:
  - 파이차트 하단에 플랫폼별 범례 추가 (색상 dot + 이름 + 퍼센티지)
  - 각 플랫폼: `{name} {percentage}%` 형태
  - `totalCount`가 0이면 "0%" 대신 빈 상태 처리

#### Step 2-8. OsSection 툴팁 스타일 수정
- **파일**: OsSection.tsx
- **작업**:
  - `<Tooltip>` 에 `contentStyle` 추가:
    ```tsx
    contentStyle={{
      backgroundColor: 'white',
      border: '1px solid #e2e8f0',
      borderRadius: 8,
      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
      fontSize: 12,
    }}
    ```
  - formatter에 퍼센티지 포함: `{count}대 ({percentage}%)`

#### Step 2-9. OsSection 로딩 UX 개선 (기간 변경 시)
- **파일**: OsSection.tsx
- **작업**:
  - 기존: `loading` → 전체 skeleton (중앙 수치 사라짐)
  - 변경: `loading && data` 일 때 이전 데이터 위에 `opacity-50` 오버레이
  - 중앙 수치도 `loading` 시 opacity 처리
  - skeleton은 최초 로딩(`loading && !data`)에만 표시

#### Step 2-10. OsSection 파이차트 클릭 outline 제거
- **파일**: OsSection.tsx
- **작업**:
  - `<Pie>` 에 `stroke="none"` 추가
  - `<Cell>` 에 `stroke="none"` 추가
  - PieChart에 `style={{ outline: 'none' }}` 추가

#### Step 2-11. OsSection 클릭 힌트 텍스트
- **파일**: OsSection.tsx
- **작업**:
  - 범례 하단에 `text-xs text-slate-400` 힌트 추가
  - i18n 키: `statistics-os-click-hint` → "플랫폼을 클릭하면 버전 정보를 확인할 수 있습니다"

**검증**: `npm run build` 통과

---

### Phase 3: DateRangePicker 전면 재설계

**목표**: 단일 캘린더 range 선택, 프리셋 버튼, 캘린더 글자/화살표 겹침 수정

#### Step 3-1. DateRangePicker → 단일 캘린더 range 모드 전환
- **파일**: DateRangePicker.tsx (전면 재작성)
- **작업**:
  - 기존: Calendar 2개 (시작/종료 분리)
  - 변경: `<Calendar mode="range" />` 단일 컴포넌트
  - react-day-picker v9의 `DateRange` 타입 활용
  - 선택 범위 시각적 하이라이트 (range_middle 스타일 자동 적용)
  - Popover 내부 구조:
    ```
    ┌─────────────────────────────────┐
    │ [7일] [30일] [90일] [직접선택]    │ ← 프리셋 버튼
    ├─────────────────────────────────┤
    │        Calendar (range)         │ ← 단일 캘린더
    └─────────────────────────────────┘
    ```

#### Step 3-2. 프리셋 버튼 추가
- **파일**: DateRangePicker.tsx
- **작업**:
  - 프리셋: 7일, 30일, 90일
  - 클릭 시 `onChangeStart(subDays(today, N))`, `onChangeEnd(today)` 호출 후 popover 닫기
  - i18n 키 추가: `statistics-date-preset-7d`, `statistics-date-preset-30d`, `statistics-date-preset-90d`

#### Step 3-3. 캘린더 글자/화살표 겹침 수정
- **파일**: DateRangePicker.tsx 내 Calendar classNames 오버라이드
- **작업**:
  - `month_caption`: `justify-center px-8` (좌우 패딩 추가로 화살표와 겹침 방지)
  - `button_previous` / `button_next`: 위치 미세 조정
  - caption_label 폭 확보

#### Step 3-4. 버튼 라벨 컴팩트화
- **파일**: DateRangePicker.tsx
- **작업**:
  - 기존: `2026/01/01 - 2026/04/08` (22자)
  - 변경: 같은 해 → `01/01 - 04/08`, 다른 해 → `2025/12 - 2026/04`
  - 짧아진 라벨로 TrendSection 헤더 overflow 방지

#### Step 3-5. props 인터페이스 변경
- **파일**: DateRangePicker.tsx, TrendSection.tsx
- **작업**:
  - 기존: `onChangeStart`, `onChangeEnd` 분리
  - 변경: `onChangeRange: (start: Date, end: Date) => void` 통합
  - TrendSection에서 호출부 수정

**검증**: `npm run build` 통과

---

### Phase 4: 랭킹 섹션 재설계

**목표**: shadcn Tabs 교체, 프로그레스 바, 순위 배지

#### Step 4-1. raw button → shadcn Tabs 교체
- **파일**: RankingSection.tsx
- **작업**:
  - 기존: `<button>` + 수동 `border-b-2 border-blue-500` (정렬 버그)
  - 변경: `<Tabs>` + `<TabsList>` + `<TabsTrigger>` + `<TabsContent>`
  - 접근성 키보드 네비게이션 자동 지원

#### Step 4-2. 순위 1~3위 배지 + 프로그레스 바
- **파일**: RankingSection.tsx
- **작업**:
  - 1위: `bg-amber-100 text-amber-700` 원형 배지
  - 2위: `bg-slate-100 text-slate-600` 원형 배지
  - 3위: `bg-orange-100 text-orange-700` 원형 배지
  - 4~5위: 기존 text 스타일 유지
  - 각 행 뒤에 배경 프로그레스 바: `(value / items[0].value) * 100`% 폭
  - 회사명 링크 색상: `text-blue-600` → `text-slate-900 hover:text-slate-600` (대시보드 색상 언어 통일)

#### Step 4-3. 랭킹 카드 전체 스타일 정리
- **파일**: RankingSection.tsx
- **작업**:
  - `rounded-xl` 통일
  - 행 간격 조정: `space-y-3` → `space-y-2`
  - 행 hover: `hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors`

**검증**: `npm run build` 통과

---

### Phase 5: 에러 상태 + 전체 마감

**목표**: 에러 UX 개선, CompanyStatsTab 통일, 최종 검증

#### Step 5-1. 에러 상태 카드 + retry 버튼
- **파일**: KpiSection.tsx, TrendSection.tsx, OsSection.tsx, RankingSection.tsx
- **작업**:
  - 기존: `<p className="text-sm text-red-500">에러 메시지</p>`
  - 변경: 카드 안에 아이콘 + 메시지 + retry 버튼
  - `useStatisticsFetch`에 `refetch` 함수 노출 추가
  - i18n 키: `statistics-retry` → "다시 시도"

#### Step 5-2. useStatisticsFetch에 refetch 추가
- **파일**: hooks/useStatisticsFetch.ts
- **작업**:
  - 반환 타입에 `refetch: () => void` 추가
  - `useCallback`으로 deps 기반 재호출 트리거 (counter increment)

#### Step 5-3. CompanyStatsTab FluctuationBadge 통일
- **파일**: CompanyStatsTab.tsx
- **작업**:
  - 인라인 badge 코드 삭제
  - `<FluctuationBadge fluctuation={item.fluctuation} />` 사용
  - import 추가

#### Step 5-4. i18n 키 일괄 추가
- **파일**: ko.json, en.json, ja.json
- **작업**: 이번 개선에서 추가되는 모든 i18n 키 일괄 등록
  - `statistics-period-daily`: 일별 / Daily / 日別
  - `statistics-period-weekly`: 주별 / Weekly / 週別
  - `statistics-period-monthly`: 월별 / Monthly / 月別
  - `statistics-os-click-hint`: 플랫폼을 클릭하면 버전 정보를 확인할 수 있습니다
  - `statistics-retry`: 다시 시도 / Retry / 再試行
  - `statistics-date-preset-7d`: 7일 / 7 days / 7日間
  - `statistics-date-preset-30d`: 30일 / 30 days / 30日間
  - `statistics-date-preset-90d`: 90일 / 90 days / 90日間

#### Step 5-5. 최종 빌드/린트 검증
- `npm run build` 통과
- `npm run lint` 통과 (신규 에러 0)

---

## 4. 파일 변경 매트릭스

| 파일 | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 |
|------|---------|---------|---------|---------|---------|
| FluctuationBadge.tsx (신규) | **생성** | | | | |
| KpiSection.tsx | **수정** | | | | **수정** |
| constants.ts | **수정** | **수정** | | | |
| TrendSection.tsx | | **수정** | | | **수정** |
| OsSection.tsx | | **수정** | | | **수정** |
| DateRangePicker.tsx | | | **전면재작성** | | |
| RankingSection.tsx | | | | **전면재작성** | **수정** |
| CompanyStatsTab.tsx | | | | | **수정** |
| useStatisticsFetch.ts | | | | | **수정** |
| ko.json / en.json / ja.json | | | **수정** | | **수정** |

---

## 5. 리스크 및 주의사항

| 리스크 | 대응 |
|--------|------|
| Calendar `mode="range"` 전환 시 react-day-picker v9 호환성 | Calendar.tsx 기존 classNames에 이미 range 스타일 정의됨 → 호환 확인됨 |
| shadcn Tabs 교체 시 기존 activeTab 상태 관리 변경 | Tabs `value` + `onValueChange` prop으로 동일 패턴 유지 |
| `useStatisticsFetch`에 refetch 추가 시 기존 사용처 영향 | 반환 타입 확장만 하므로 하위 호환 유지 |
| METRIC_COLORS 변경 시 차트 가독성 | muted 색상 간 Delta E ≥ 20 유지 (색맹 접근성) |
| `src/components/ui/calendar.tsx` — shadcn/ui CLI 관리 컴포넌트 | classNames 오버라이드는 사용측에서 하므로 calendar.tsx 직접 수정 불필요 |

---

## 6. 완료 기준

1. `npm run build` 통과
2. `npm run lint` 통과 (신규 에러 0)
3. 사용자 지적 10개 항목 전부 해소
4. 감사 발견 7개 항목 중 HIGH/MEDIUM 전부 해소
5. FluctuationBadge 디자인 KpiSection ↔ CompanyStatsTab 일치
