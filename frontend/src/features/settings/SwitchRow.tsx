import { Switch } from '@/components/ui/Switch'

interface Props {
  title: string
  hint: string
  on: boolean
  busy: boolean
  onChange: (on: boolean) => void
}

/** One setting that is on or off, with a line about what it does. */
export function SwitchRow({ title, hint, on, busy, onChange }: Props) {
  return (
    <div className="flex items-start justify-between gap-5 py-4 first:pt-1 last:pb-1">
      <div className="min-w-0 space-y-2 text-sm">
        <h3 className="text-base font-medium">{title}</h3>
        <p className="text-muted">{hint}</p>
      </div>
      <Switch on={on} label={title} disabled={busy} onChange={onChange} />
    </div>
  )
}
