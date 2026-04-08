import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

interface SearchFieldOption {
  value: string
  label: string
}

interface Props {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  searchField?: string
  onSearchFieldChange?: (value: string) => void
  searchFieldOptions?: SearchFieldOption[]
}

const CompanySearchBar = ({
  value,
  onChange,
  placeholder,
  searchField,
  onSearchFieldChange,
  searchFieldOptions,
}: Props) => {
  return (
    <div className="relative flex min-w-[200px] max-w-md flex-1 items-center">
      {searchFieldOptions && searchField !== undefined && onSearchFieldChange ? (
        <Select value={searchField} onValueChange={onSearchFieldChange}>
          <SelectTrigger className="h-9 w-[120px] rounded-r-none border-r-0 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {searchFieldOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value} className="text-sm">
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={searchFieldOptions ? 'rounded-l-none pl-9 pr-8' : 'pl-9 pr-8'}
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>
    </div>
  )
}

export default CompanySearchBar
