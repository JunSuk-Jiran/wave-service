import { useTranslation } from 'react-i18next'
import { HardDrive, Upload, CalendarSearch, BarChart3 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { getGradeTypeBadge, formatSearchPeriod } from './constants/gradeUtils'
import GradeComparisonSheet from './GradeComparisonSheet'
import type { Grade } from '@/types/grade'

interface GradePopoverProps {
  grade: Grade | undefined
  gradeName: string
  label: string
}

const GradePopover = ({ grade, gradeName, label }: GradePopoverProps) => {
  const { t } = useTranslation()

  if (!grade) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
        <span className="text-slate-400">{label}</span>
        {gradeName}
      </span>
    )
  }

  const typeBadge = getGradeTypeBadge(grade, t)
  const searchPeriodText = formatSearchPeriod(grade.searchable_period, t)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200 cursor-pointer"
        >
          <span className="text-slate-400">{label}</span>
          {grade.label}
          <span className="text-slate-300">({gradeName})</span>
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-96 max-h-[70vh] overflow-y-auto p-0">
        {/* Header */}
        <div className="border-b border-slate-100 px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">{grade.label}</p>
              <p className="mt-0.5 font-mono text-xs text-slate-400">{grade.name}</p>
            </div>
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold',
                typeBadge.className,
              )}
            >
              {typeBadge.label}
            </span>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-px bg-slate-100 px-px">
          <PopoverStat
            icon={<HardDrive className="h-3.5 w-3.5" />}
            label={t('grade-storage')}
            value={`${grade.storage_size} GB`}
          />
          <PopoverStat
            icon={<Upload className="h-3.5 w-3.5" />}
            label={t('grade-transfer-limit')}
            value={`${grade.transfer_each_size_limit} MB`}
          />
          <PopoverStat
            icon={<CalendarSearch className="h-3.5 w-3.5" />}
            label={t('grade-search-period')}
            value={searchPeriodText}
          />
        </div>

        {/* Features */}
        {grade.features.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-3">
            <p className="mb-1.5 text-xs font-semibold text-slate-500">
              {t('grade-features')}{' '}
              <span className="font-normal text-slate-400">({grade.features.length})</span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {grade.features.map((f) => (
                <span key={f} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                  {t(`feature-${f}`, f)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Third-party */}
        {grade.third_party_servers.length > 0 && (
          <div className="border-t border-slate-100 px-4 py-3">
            <p className="mb-1.5 text-xs font-semibold text-slate-500">
              {t('grade-third-party')}{' '}
              <span className="font-normal text-slate-400">
                ({grade.third_party_servers.length})
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {grade.third_party_servers.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                >
                  {t(`third-party-${s}`, s)}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 등급 비교표 사이드바 */}
        <div className="border-t border-slate-100 px-4 py-2.5">
          <GradeComparisonSheet currentGradeName={gradeName}>
            <button
              type="button"
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              {t('grade-view-comparison')}
              <BarChart3 className="h-3 w-3" />
            </button>
          </GradeComparisonSheet>
        </div>
      </PopoverContent>
    </Popover>
  )
}

function PopoverStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="bg-white px-3 py-2.5 text-center">
      <div className="mb-0.5 flex items-center justify-center text-slate-400">{icon}</div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-0.5 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  )
}

export default GradePopover
