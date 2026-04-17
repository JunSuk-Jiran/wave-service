import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Crown,
  HardDrive,
  Upload,
  CalendarSearch,
  Sparkles,
  Server,
  Check,
  Minus,
  ArrowRight,
  ChevronDown,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useGrades } from './hooks/useGrades'
import { getGradeTypeBadge, formatSearchPeriod } from './constants/gradeUtils'
import type { Grade } from '@/types/grade'

interface GradeComparisonSheetProps {
  currentGradeName: string
  children: React.ReactNode
}

const GradeComparisonSheet = ({ currentGradeName, children }: GradeComparisonSheetProps) => {
  const { t } = useTranslation()
  const { grades, loading, error } = useGrades()
  const [compareTarget, setCompareTarget] = useState<string | null>(null)

  const currentGrade = grades.find((g) => g.name === currentGradeName)
  const targetGrade = compareTarget ? grades.find((g) => g.name === compareTarget) : null

  /* 무료/체험판 vs 유료 그룹 분리 */
  const { freeGrades, paidGrades } = useMemo(() => {
    const free: Grade[] = []
    const paid: Grade[] = []
    for (const g of grades) {
      if (g.is_free || g.is_trial) free.push(g)
      else paid.push(g)
    }
    return { freeGrades: free, paidGrades: paid }
  }, [grades])

  return (
    <Sheet>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="flex w-[480px] flex-col overflow-hidden sm:max-w-[480px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Crown className="h-4 w-4 text-amber-500" />
            {t('grade-view-comparison')}
          </SheetTitle>
        </SheetHeader>

        {loading ? (
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 text-center text-sm text-red-500">{t('grade-load-error')}</div>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pt-2">
            {/* 현재 등급 요약 */}
            {currentGrade && <CurrentGradeBanner grade={currentGrade} />}

            {/* 등급 선택 */}
            <div className="mt-3 space-y-3">
              <GradeGroup
                title={t('grade-category-free')}
                grades={freeGrades}
                currentGradeName={currentGradeName}
                compareTarget={compareTarget}
                onSelect={setCompareTarget}
              />
              <GradeGroup
                title={t('grade-category-paid')}
                grades={paidGrades}
                currentGradeName={currentGradeName}
                compareTarget={compareTarget}
                onSelect={setCompareTarget}
              />
            </div>

            {/* 비교 영역 */}
            <div className="mt-4 border-t border-slate-100 pt-3">
              {currentGrade && targetGrade ? (
                <ComparisonView current={currentGrade} target={targetGrade} />
              ) : (
                <div className="rounded-lg border border-dashed border-slate-200 px-4 py-4 text-center">
                  <p className="text-xs text-slate-400">{t('grade-compare-select')}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}

/* ─── 현재 등급 배너 ─── */

function CurrentGradeBanner({ grade }: { grade: Grade }) {
  const { t } = useTranslation()
  const typeBadge = getGradeTypeBadge(grade, t)

  return (
    <div className="rounded-lg border border-primary-200 bg-primary-50/60 px-3 py-2.5">
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-primary-100 px-1.5 py-px text-[10px] font-semibold text-primary-700">
          {t('grade-current')}
        </span>
        <span className="text-sm font-semibold text-slate-900">{grade.label}</span>
        <span
          className={cn(
            'inline-flex items-center rounded-full px-1.5 py-px text-[10px] font-semibold',
            typeBadge.className,
          )}
        >
          {typeBadge.label}
        </span>
      </div>
      <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1">
          <HardDrive className="h-3 w-3" />
          {grade.storage_size} GB
        </span>
        <span className="flex items-center gap-1">
          <Upload className="h-3 w-3" />
          {grade.transfer_each_size_limit} MB
        </span>
        <span className="flex items-center gap-1">
          <CalendarSearch className="h-3 w-3" />
          {formatSearchPeriod(grade.searchable_period, t)}
        </span>
      </div>
    </div>
  )
}

/* ─── 등급 그룹 (접기/펼치기) ─── */

function GradeGroup({
  title,
  grades,
  currentGradeName,
  compareTarget,
  onSelect,
}: {
  title: string
  grades: Grade[]
  currentGradeName: string
  compareTarget: string | null
  onSelect: (name: string | null) => void
}) {
  const { t } = useTranslation()
  const [collapsed, setCollapsed] = useState(false)

  if (grades.length === 0) return null

  return (
    <div>
      <button
        type="button"
        onClick={() => setCollapsed(!collapsed)}
        className="mb-1.5 flex w-full items-center gap-1.5 text-left cursor-pointer"
      >
        <ChevronDown
          className={cn('h-3 w-3 text-slate-400 transition-transform', collapsed && '-rotate-90')}
        />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        <span className="text-[11px] text-slate-300">({grades.length})</span>
      </button>

      {!collapsed && (
        <div className="flex flex-wrap gap-1.5">
          {grades.map((grade) => {
            const isCurrent = grade.name === currentGradeName
            const isTarget = grade.name === compareTarget
            const typeBadge = getGradeTypeBadge(grade, t)

            return (
              <button
                key={grade.name}
                type="button"
                title={grade.name}
                onClick={() => {
                  if (isCurrent) return
                  onSelect(isTarget ? null : grade.name)
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all',
                  isCurrent && 'border-primary-200 bg-primary-50 text-primary-700 cursor-default',
                  isTarget &&
                    'border-violet-300 bg-violet-50 text-violet-700 ring-1 ring-violet-200 cursor-pointer',
                  !isCurrent &&
                    !isTarget &&
                    'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 cursor-pointer',
                )}
              >
                <span className="font-medium">{grade.label}</span>
                <span
                  className={cn(
                    'rounded-full px-1 py-px text-[9px] font-semibold leading-none',
                    typeBadge.className,
                  )}
                >
                  {typeBadge.label}
                </span>
                {isTarget && <Check className="h-3 w-3 text-violet-500" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ─── 비교 뷰 ─── */

function ComparisonView({ current, target }: { current: Grade; target: Grade }) {
  const { t } = useTranslation()

  const currentBadge = getGradeTypeBadge(current, t)
  const targetBadge = getGradeTypeBadge(target, t)

  return (
    <div className="space-y-3">
      {/* 비교 헤더 */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="text-center">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
              currentBadge.className,
            )}
          >
            {currentBadge.label}
          </span>
          <p className="mt-1 text-sm font-semibold text-slate-900">{current.label}</p>
        </div>
        <ArrowRight className="h-4 w-4 text-slate-300" />
        <div className="text-center">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
              targetBadge.className,
            )}
          >
            {targetBadge.label}
          </span>
          <p className="mt-1 text-sm font-semibold text-slate-900">{target.label}</p>
        </div>
      </div>

      {/* 수치 비교 */}
      <div className="space-y-1.5">
        <CompareRow
          icon={<HardDrive className="h-3.5 w-3.5" />}
          label={t('grade-storage')}
          currentVal={`${current.storage_size} GB`}
          targetVal={`${target.storage_size} GB`}
          diff={target.storage_size - current.storage_size}
          unit="GB"
        />
        <CompareRow
          icon={<Upload className="h-3.5 w-3.5" />}
          label={t('grade-transfer-limit')}
          currentVal={`${current.transfer_each_size_limit} MB`}
          targetVal={`${target.transfer_each_size_limit} MB`}
          diff={target.transfer_each_size_limit - current.transfer_each_size_limit}
          unit="MB"
        />
        <CompareRow
          icon={<CalendarSearch className="h-3.5 w-3.5" />}
          label={t('grade-search-period')}
          currentVal={formatSearchPeriod(current.searchable_period, t)}
          targetVal={formatSearchPeriod(target.searchable_period, t)}
          diff={
            current.searchable_period === 0 || target.searchable_period === 0
              ? null
              : target.searchable_period - current.searchable_period
          }
        />
      </div>

      {/* 기능 비교 */}
      <FeatureCompare
        icon={<Sparkles className="h-3.5 w-3.5 text-blue-500" />}
        label={t('grade-features')}
        currentItems={current.features}
        targetItems={target.features}
        translationPrefix="feature-"
      />

      {/* 서드파티 비교 */}
      <FeatureCompare
        icon={<Server className="h-3.5 w-3.5 text-slate-500" />}
        label={t('grade-third-party')}
        currentItems={current.third_party_servers}
        targetItems={target.third_party_servers}
        translationPrefix="third-party-"
      />
    </div>
  )
}

/* ─── 수치 비교 행 ─── */

function CompareRow({
  icon,
  label,
  currentVal,
  targetVal,
  diff,
  unit,
}: {
  icon: React.ReactNode
  label: string
  currentVal: string
  targetVal: string
  diff: number | null
  unit?: string
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-lg bg-slate-50 px-3 py-2">
      <div className="text-right">
        <span className="text-sm font-medium text-slate-700">{currentVal}</span>
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <div className="flex items-center gap-1 text-slate-400">{icon}</div>
        <span className="text-[10px] text-slate-400">{label}</span>
        {diff != null && diff !== 0 && (
          <span
            className={cn(
              'text-[10px] font-semibold',
              diff > 0 ? 'text-emerald-600' : 'text-red-500',
            )}
          >
            {diff > 0 ? '+' : ''}
            {diff}
            {unit ? ` ${unit}` : ''}
          </span>
        )}
      </div>
      <div className="text-left">
        <span className="text-sm font-medium text-slate-700">{targetVal}</span>
      </div>
    </div>
  )
}

/* ─── 기능 비교 ─── */

function FeatureCompare({
  icon,
  label,
  currentItems,
  targetItems,
  translationPrefix,
}: {
  icon: React.ReactNode
  label: string
  currentItems: string[]
  targetItems: string[]
  translationPrefix: string
}) {
  const { t } = useTranslation()
  const allItems = [...new Set([...currentItems, ...targetItems])].sort()

  if (allItems.length === 0) return null

  const inCurrent = new Set(currentItems)
  const inTarget = new Set(targetItems)

  return (
    <div>
      <div className="mb-1.5 flex items-center gap-1.5">
        {icon}
        <span className="text-xs font-semibold text-slate-600">{label}</span>
      </div>
      <div className="space-y-0.5">
        {allItems.map((item) => {
          const hasCurrent = inCurrent.has(item)
          const hasTarget = inTarget.has(item)

          return (
            <div
              key={item}
              className="grid grid-cols-[20px_1fr_20px] items-center gap-2 rounded-md bg-slate-50 px-2 py-1"
            >
              {hasCurrent ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Minus className="h-3.5 w-3.5 text-slate-300" />
              )}
              <span className="truncate text-xs text-slate-600">
                {t(`${translationPrefix}${item}`, item)}
              </span>
              {hasTarget ? (
                <Check className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Minus className="h-3.5 w-3.5 text-slate-300" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default GradeComparisonSheet
