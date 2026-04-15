import { useState, useEffect, useMemo, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { addMonths, addYears, format, isSameYear, subMonths, subYears } from 'date-fns'
import type { Locale } from 'date-fns'
import { ko } from 'date-fns/locale/ko'
import { ja } from 'date-fns/locale/ja'
import { enUS } from 'date-fns/locale/en-US'
import { CalendarIcon, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import type { DateRange } from 'react-day-picker'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

const DATE_FNS_LOCALES: Record<string, Locale> = { ko, ja, en: enUS }

interface DateRangePickerProps {
  startDate: Date
  endDate: Date
  onChangeRange: (start: Date, end: Date) => void
}

const DateRangePicker = ({ startDate, endDate, onChangeRange }: DateRangePickerProps) => {
  const { t, i18n } = useTranslation()
  const [open, setOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [pendingRange, setPendingRange] = useState<DateRange | undefined>(undefined)
  const [displayMonth, setDisplayMonth] = useState<Date>(startDate)

  const locale = DATE_FNS_LOCALES[i18n.language] ?? DATE_FNS_LOCALES.ko

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 640px)')
    setIsMobile(mql.matches)
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        setPendingRange({ from: startDate, to: endDate })
        setDisplayMonth(startDate)
      } else if (pendingRange?.from && pendingRange?.to) {
        onChangeRange(pendingRange.from, pendingRange.to)
      }
      setOpen(nextOpen)
    },
    [startDate, endDate, pendingRange, onChangeRange],
  )

  const navBtnClass =
    'inline-flex items-center justify-center h-7 w-7 rounded-md bg-transparent p-0 opacity-50 hover:opacity-100 border border-slate-200 text-slate-700 transition-colors hover:bg-slate-50'

  const handleRangeSelect = useCallback((range: DateRange | undefined) => {
    if (!range?.from) return
    setPendingRange({ from: range.from, to: range.to })
  }, [])

  const displayRange: DateRange =
    open && pendingRange ? pendingRange : { from: startDate, to: endDate }
  const headerStart = displayRange.from ?? startDate
  const headerEnd = displayRange.to

  const formatDateShort = useMemo(() => {
    return (date: Date) => {
      const today = new Date()
      if (isSameYear(date, today)) {
        return format(date, 'MM/dd', { locale })
      }
      return format(date, 'yy/MM/dd', { locale })
    }
  }, [locale])

  const formatDateFull = (date: Date) => format(date, 'yyyy.MM.dd', { locale })

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="h-8 gap-1.5 border-slate-200 px-2.5 text-xs font-normal text-slate-700 hover:bg-slate-50"
        >
          <CalendarIcon className="h-3 w-3 text-slate-400" />
          <span className="flex items-center gap-1">
            <span className="font-medium">{formatDateShort(startDate)}</span>
            <span className="text-slate-300">~</span>
            <span className="font-medium">{formatDateShort(endDate)}</span>
          </span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        {/* 선택 상태 헤더 + 네비게이션 */}
        <div className="flex items-center justify-between border-b border-slate-100 px-3 py-3">
          <div className="flex gap-0.5">
            <button
              type="button"
              className={navBtnClass}
              onClick={() => setDisplayMonth((m) => subYears(m, 1))}
            >
              <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              className={navBtnClass}
              onClick={() => setDisplayMonth((m) => subMonths(m, 1))}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-medium text-slate-400">
                {t('statistics-date-start')}
              </span>
              <span className="text-sm font-semibold text-blue-600">
                {formatDateFull(headerStart)}
              </span>
            </div>
            <span className="self-center text-slate-300">~</span>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-medium text-slate-400">
                {t('statistics-date-end')}
              </span>
              <span
                className={`text-sm font-semibold ${headerEnd ? 'text-blue-600' : 'text-slate-300'}`}
              >
                {headerEnd ? formatDateFull(headerEnd) : '----.--.--'}
              </span>
            </div>
          </div>
          <div className="flex gap-0.5">
            <button
              type="button"
              className={navBtnClass}
              onClick={() => setDisplayMonth((m) => addMonths(m, 1))}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              className={navBtnClass}
              onClick={() => setDisplayMonth((m) => addYears(m, 1))}
            >
              <ChevronsRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <Calendar
          mode="range"
          locale={locale}
          month={displayMonth}
          onMonthChange={setDisplayMonth}
          selected={displayRange}
          onSelect={handleRangeSelect}
          disabled={(date) => date > new Date()}
          numberOfMonths={isMobile ? 1 : 2}
          className="date-range-calendar"
          classNames={{
            months: 'flex flex-col sm:flex-row gap-2',
            month_caption: 'flex justify-center pt-2 pb-1 relative items-center w-full',
            caption_label: 'text-sm font-medium',
            nav: 'flex items-center gap-1',
            button_previous: 'hidden',
            button_next: 'hidden',
            day: 'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-blue-50 [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has(>.day-range-end)]:rounded-r-md [&:has(>.day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md',
            day_button:
              'inline-flex items-center justify-center whitespace-nowrap text-sm font-normal transition-colors focus-visible:outline-none h-8 w-8 p-0 hover:bg-blue-50 hover:text-blue-700 aria-selected:opacity-100',
            selected:
              'bg-blue-600 text-white hover:bg-blue-700 hover:text-white focus:bg-blue-600 focus:text-white',
            range_middle: 'aria-selected:bg-blue-50 aria-selected:text-blue-900',
            today: 'bg-blue-50 text-blue-700 font-semibold',
            outside: 'day-outside text-slate-300 pointer-events-none',
          }}
          components={{
            Nav: () => <></>,
            Chevron: () => <></>,
          }}
        />
      </PopoverContent>
    </Popover>
  )
}

export default DateRangePicker
