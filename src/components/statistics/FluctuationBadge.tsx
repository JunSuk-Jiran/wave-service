import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import { formatFluctuation } from './utils'

const FluctuationBadge = ({ fluctuation }: { fluctuation: number }) => {
  const { text, color, icon } = formatFluctuation(fluctuation)
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-medium ${color}`}
    >
      {icon === 'up' && <ArrowUp className="h-3 w-3" />}
      {icon === 'down' && <ArrowDown className="h-3 w-3" />}
      {icon === 'dash' && <Minus className="h-3 w-3" />}
      {text}
    </span>
  )
}

export default FluctuationBadge
