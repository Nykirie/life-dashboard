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
      className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-sand-100 p-4 hover:bg-sand-200 focus-visible:outline-2 focus-visible:outline-brown-600"
    >
      <NotebookPen size={20} className="shrink-0 text-brown-600" aria-hidden />
      <span>{t('reflections.prompt', { month: formatDay(`${month}-01`, 'LLLL', locale) })}</span>
    </Link>
  )
}
