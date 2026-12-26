interface SwitchProps {
  on: boolean
  label: string
  disabled?: boolean
  onChange: (on: boolean) => void
}

/** Turns something on or off at once, without a Save button. */
export function Switch({ on, label, disabled, onChange }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`flex h-6.5 w-11.5 shrink-0 rounded-full p-0.75 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50 motion-reduce:transition-none ${on ? 'bg-accent' : 'bg-muted/60'}`}
    >
      <span
        aria-hidden
        className={`size-5 rounded-full bg-white transition-transform motion-reduce:transition-none ${on ? 'translate-x-5' : ''}`}
      />
    </button>
  )
}
