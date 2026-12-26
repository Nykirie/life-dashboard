import { Shuffle } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Sprig } from '@/components/ui/Sprig'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import { useThoughts } from './hooks'

/** One thought picked at random, to come back to. */
export function RememberCard({ total, pageSize }: { total: number; pageSize: number }) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const [picked, setPicked] = useState(() => Math.floor(Math.random() * total))
  // One may have been deleted since.
  const index = Math.min(picked, total - 1)
  const { data } = useThoughts('', Math.floor(index / pageSize))
  const thought = data?.content[index % pageSize]
  if (!thought) return null

  const another = () => setPicked((index + 1 + Math.floor(Math.random() * (total - 1))) % total)

  return (
    <section
      aria-label={t('thoughts.remember')}
      className="relative overflow-hidden rounded-2xl bg-sage px-6 py-7 text-white md:px-10 md:py-9"
    >
      <Sprig className="pointer-events-none absolute -bottom-3 right-4 h-32 text-white/20" />
      <p className="text-xs font-semibold uppercase tracking-wide">{t('thoughts.remember')}</p>
      <blockquote
        aria-live="polite"
        className={`mt-3 max-w-4xl whitespace-pre-wrap break-words font-display leading-snug ${thought.text.length > 160 ? 'text-lg' : 'text-2xl md:text-3xl'}`}
      >
        {thought.text}
      </blockquote>
      <div className="relative mt-5 flex flex-wrap items-center gap-4 text-sm">
        <time dateTime={thought.date}>{formatDay(thought.date, 'd MMMM yyyy', locale)}</time>
        <Button
          variant="secondary"
          className="inline-flex items-center gap-1.5 !text-ink"
          onClick={another}
        >
          <Shuffle size={15} aria-hidden /> {t('thoughts.another')}
        </Button>
      </div>
    </section>
  )
}
