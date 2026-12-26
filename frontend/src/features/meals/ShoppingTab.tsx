import { ShoppingBasket } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { useShoppingList } from './hooks'

const storageKey = (weekStart: string) => `shopping:${weekStart}`

function readBought(weekStart: string): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey(weekStart)) ?? '[]')
    return Array.isArray(saved) ? saved.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

/** The ingredients of the week's recipes. What is already bought is remembered in this browser only. */
export function ShoppingTab({ weekStart }: { weekStart: string }) {
  const { t } = useTranslation()
  const { data, isPending, error } = useShoppingList(weekStart)
  const [bought, setBought] = useState(() => readBought(weekStart))

  const toggle = (item: string) => {
    const next = bought.includes(item) ? bought.filter((x) => x !== item) : [...bought, item]
    setBought(next)
    localStorage.setItem(storageKey(weekStart), JSON.stringify(next))
  }

  return (
    <Card title={t('meals.shopping')} icon={ShoppingBasket} className="max-w-xl">
      <ErrorNote error={error} />
      {isPending && <p>{t('common.loading')}</p>}
      {data?.length === 0 && <p className="text-sm">{t('meals.shoppingEmpty')}</p>}
      <ul className="space-y-1.5">
        {data?.map(({ text, count }) => {
          const key = text.toLowerCase()
          const done = bought.includes(key)
          return (
            <li key={key}>
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 size-4 shrink-0"
                  checked={done}
                  onChange={() => toggle(key)}
                />
                <span className={`min-w-0 break-words ${done ? 'text-muted line-through' : ''}`}>
                  {text}
                  {count > 1 && ` (× ${count})`}
                </span>
              </label>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
