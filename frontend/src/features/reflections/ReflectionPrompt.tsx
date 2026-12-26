import { NotebookPen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useReflections } from './hooks'
import { monthToReflectOn } from './months'

/** On the home screen around the end of a month, until something is written for it. */
export function ReflectionPrompt({ today }: { today: string }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const month = monthToReflectOn(today)
  const { data } = useReflections(month !== null)
  if (!month || !data || data.some((r) => r.month === month)) return null

  return (
    <Link
      to={`/reflections/${month}`}
      className="flex items-center gap-3 rounded-xl bg-tint-lavender p-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
    >
      <NotebookPen size={20} className="shrink-0 text-muted" aria-hidden />
      <span>{t('reflections.prompt', { month: formatDay(`${month}-01`, 'LLLL', locale) })}</span>
    </Link>
  )
}
