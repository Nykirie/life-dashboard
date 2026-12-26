import type { LucideIcon } from 'lucide-react'

interface IconButtonProps {
  icon: LucideIcon
  label: string
  disabled?: boolean
  onClick: () => void
}

export function IconButton({ icon: Icon, label, disabled, onClick }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded p-1.5 hover:bg-sand-100 focus-visible:outline-2 focus-visible:outline-brown-600 disabled:opacity-30"
    >
      <Icon size={16} aria-hidden />
    </button>
  )
}
