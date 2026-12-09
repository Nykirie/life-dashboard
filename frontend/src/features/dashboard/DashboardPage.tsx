import { format } from 'date-fns'
import { bg, enUS } from 'date-fns/locale'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useMe } from '@/features/auth/useMe'

function greetingKey(hour: number) {
  if (hour < 12) return 'dashboard.greeting.morning'
  if (hour < 18) return 'dashboard.greeting.afternoon'
  return 'dashboard.greeting.evening'
}

/** Placeholder until the real dashboard (SPEC 3.2) is built in stage 4. */
export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  const { data: me } = useMe()
  const [now] = useState(() => new Date())
  const date = format(now, 'EEEE, d MMMM', { locale: i18n.language === 'bg' ? bg : enUS })

  return (
    <p className="text-lg">
      {t(greetingKey(now.getHours()), { name: me?.displayName })} — {date}
    </p>
  )
}
