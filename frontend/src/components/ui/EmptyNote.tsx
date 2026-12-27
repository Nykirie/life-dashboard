import { Plus } from 'lucide-react'
import { Button } from './Button'

interface Props {
  text: string
  /** What the button does, e.g. "Add a bill". */
  action: string
  onAction: () => void
}

/** Says that a card is empty and gives the way to fill it. */
export function EmptyNote({ text, action, onAction }: Props) {
  return (
    <div className="space-y-3 text-sm">
      <p>{text}</p>
      <Button
        variant="secondary"
        className="inline-flex items-center gap-1 !px-3 !py-1.5"
        onClick={onAction}
      >
        <Plus size={16} aria-hidden /> {action}
      </Button>
    </div>
  )
}
