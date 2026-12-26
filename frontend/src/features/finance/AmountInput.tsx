import { useEffect, useRef } from 'react'
import type { InputHTMLAttributes } from 'react'
import { useTranslation } from 'react-i18next'
import { Input } from '@/components/ui/Field'
import { parseNumber } from '@/lib/numbers'

/** An amount of money above zero; both a comma and a dot work. */
export function AmountInput(props: InputHTMLAttributes<HTMLInputElement>) {
  const { t } = useTranslation()
  const input = useRef<HTMLInputElement>(null)
  const zero = parseNumber(String(props.value ?? '')) === 0

  // The browser says it next to the field and does not send the form.
  useEffect(() => {
    input.current?.setCustomValidity(zero ? t('finance.aboveZero') : '')
  }, [zero, t])

  return (
    <Input
      ref={input}
      inputMode="decimal"
      autoComplete="off"
      pattern="\d{1,10}([.,]\d{1,2})?"
      placeholder="0"
      {...props}
    />
  )
}
