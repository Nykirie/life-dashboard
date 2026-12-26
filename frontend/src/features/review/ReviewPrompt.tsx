import { NotebookPen } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { WeekStart } from '@/features/auth/api'
import { REVIEW_FIELDS } from './api'
import { useReview } from './hooks'
import { weekToReview } from './weeks'

/** On the home screen at the end of a week, until something is written for it. */
export function ReviewPrompt({ today, weekStart }: { today: string; weekStart: WeekStart }) {
  const { t } = useTranslation()
  const week = weekToReview(today, weekStart)
  const { data } = useReview(week ?? today, week !== null)
  if (!week || !data || REVIEW_FIELDS.some((field) => data.text[field].trim())) return null

  return (
    <Link
      to={`/review?week=${week}`}
      className="flex items-center gap-3 rounded-2xl border border-sand-200 bg-sand-100 p-4 hover:bg-sand-200 focus-visible:outline-2 focus-visible:outline-brown-600"
    >
      <NotebookPen size={20} className="shrink-0 text-brown-600" aria-hidden />
      <span>{t('review.prompt')}</span>
    </Link>
  )
}
