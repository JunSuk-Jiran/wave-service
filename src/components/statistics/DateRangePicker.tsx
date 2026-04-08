import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import { CalendarIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface DateRangePickerProps {
  startDate: Date
  endDate: Date
  onChangeStart: (date: Date) => void
  onChangeEnd: (date: Date) => void
}

const DateRangePicker = ({
  startDate,
  endDate,
  onChangeStart,
  onChangeEnd,
}: DateRangePickerProps) => {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="gap-2">
          <CalendarIcon className="h-4 w-4" />
          {format(startDate, 'yyyy/MM/dd')} - {format(endDate, 'yyyy/MM/dd')}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <div className="flex gap-4 p-4">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">{t('statistics-date-start')}</p>
            <Calendar
              mode="single"
              selected={startDate}
              onSelect={(date) => {
                if (date) onChangeStart(date)
              }}
              disabled={(date) => date > endDate}
            />
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-700">{t('statistics-date-end')}</p>
            <Calendar
              mode="single"
              selected={endDate}
              onSelect={(date) => {
                if (date) onChangeEnd(date)
              }}
              disabled={(date) => date < startDate}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export default DateRangePicker
