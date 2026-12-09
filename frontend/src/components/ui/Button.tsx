import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'danger'

const styles: Record<Variant, string> = {
  primary: 'bg-brown-600 text-white hover:bg-brown-800',
  secondary: 'bg-sand-100 text-brown-800 hover:bg-sand-200 border border-sand-200',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export function Button({ variant = 'primary', className = '', ...rest }: Props) {
  return (
    <button
      className={`rounded-md px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown-600 disabled:opacity-50 ${styles[variant]} ${className}`}
      {...rest}
    />
  )
}
