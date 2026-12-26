import type { InputHTMLAttributes } from 'react'
import { Input } from '@/components/ui/Field'

/** An amount of money; both a comma and a dot work. */
export function AmountInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      inputMode="decimal"
      autoComplete="off"
      pattern="\d{1,10}([.,]\d{1,2})?"
      placeholder="0"
      {...props}
    />
  )
}
