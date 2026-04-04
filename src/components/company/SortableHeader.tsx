import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { SortState } from '@/types/common'

interface Props {
  label: string
  column: string
  sort: SortState | null
  onSort: (column: string) => void
  align?: 'left' | 'right'
}

const SortableHeader = ({ label, column, sort, onSort, align = 'left' }: Props) => {
  const isActive = sort?.column === column

  return (
    <th
      className={cn(
        'px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 select-none cursor-pointer transition-colors hover:text-slate-700 hover:bg-slate-100/50',
        align === 'right' && 'text-right',
      )}
      onClick={() => onSort(column)}
    >
      <span
        className={cn('inline-flex items-center gap-1', align === 'right' && 'flex-row-reverse')}
      >
        {label}
        {isActive && sort?.direction === 'asc' ? (
          <ArrowUp className="h-3.5 w-3.5 text-primary-600" />
        ) : isActive && sort?.direction === 'desc' ? (
          <ArrowDown className="h-3.5 w-3.5 text-primary-600" />
        ) : (
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-300" />
        )}
      </span>
    </th>
  )
}

export default SortableHeader
