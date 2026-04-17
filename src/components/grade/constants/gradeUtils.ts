import type { TFunction } from 'i18next'
import type { Grade } from '@/types/grade'

export function getGradeTypeBadge(grade: Grade, t: TFunction) {
  if (grade.is_free) {
    return {
      label: t('grade-free'),
      className: 'bg-emerald-50 text-emerald-700 ring-emerald-200/60',
    }
  }
  if (grade.is_trial) {
    return {
      label: t('grade-trial'),
      className: 'bg-amber-50 text-amber-700 ring-amber-200/60',
    }
  }
  return {
    label: t('grade-paid'),
    className: 'bg-violet-50 text-violet-700 ring-violet-200/60',
  }
}

export function formatSearchPeriod(period: number, t: TFunction) {
  return period === 0 ? t('grade-unlimited') : t('grade-days', { count: period })
}
