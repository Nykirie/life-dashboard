import { LayoutDashboard } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { NavGroup } from './navigation'

/** Until this scroll position the island is full, further down only the current page stays. */
const COMPACT_AFTER_PX = 80

interface Props {
  groups: NavGroup[]
  /** The area of the current page; undefined on pages outside the areas, such as settings. */
  currentId: string | undefined
  /** Name of the current page, shown while the island is small. */
  title: string
}

/** The areas of life in a floating pill. While scrolling it shrinks to the current page. */
export function Island({ groups, currentId, title }: Props) {
  const { t } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  /** The pointer, the keyboard or a tap is in the island. */
  const [active, setActive] = useState(false)
  const compact = scrolled && !active

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > COMPACT_AFTER_PX)
      if (window.scrollY <= COMPACT_AFTER_PX) setActive(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const areas: { id: string; to: string; icon: LucideIcon; label: string }[] = [
    { id: 'home', to: '/', icon: LayoutDashboard, label: t('nav.dashboard') },
    ...groups.map((g) => ({
      id: g.id,
      to: g.items[0].to,
      icon: g.icon,
      label: t(`nav.groups.${g.id}`),
    })),
  ]
  /** The one that stays while the island is small. */
  const keptId = currentId ?? 'home'

  return (
    <nav
      aria-label={t('layout.mainNavigation')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setActive(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setActive(false)}
      onClickCapture={(e) => {
        // A tap on the small island only makes it big.
        if (!compact) return
        e.preventDefault()
        e.stopPropagation()
        setActive(true)
      }}
      className={`pointer-events-auto flex max-w-full rounded-full bg-sage p-1.5 text-white shadow-lg shadow-ink/15 ${compact ? '' : 'gap-0.5 sm:gap-1'}`}
    >
      {areas.map(({ id, to, icon: Icon, label }) => {
        const current = id === currentId
        const kept = id === keptId
        return (
          <Link
            key={id}
            to={to}
            aria-label={label}
            title={label}
            aria-current={current ? 'true' : undefined}
            className={`flex h-10 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-full text-sm transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${
              compact && !kept
                ? 'invisible max-w-0 px-0 opacity-0'
                : 'max-w-72 px-2.5 opacity-100 lg:px-3'
            } ${current ? 'bg-sage-dark' : 'hover:bg-sage-dark/50'}`}
          >
            <Icon size={18} className="shrink-0" aria-hidden />
            <span className={compact && kept ? '' : 'hidden xl:inline'}>
              {compact && kept ? title : label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
