import { useTranslation } from 'react-i18next'
import { NavLink, useSearchParams } from 'react-router-dom'
import { Sprig } from '@/components/ui/Sprig'
import type { NavGroup, NavItem } from './navigation'

/**
 * The pages of one area: a panel on the left, on a phone a row that scrolls sideways.
 * It sticks exactly where the layout puts it, so it never moves, and reaches the bottom of the screen.
 */
export function AreaMenu({ group }: { group: NavGroup }) {
  const { t } = useTranslation()
  const [params] = useSearchParams()
  const address = ({ to, keeps }: NavItem) => {
    const kept = keeps && params.get(keeps)
    return kept ? `${to}?${new URLSearchParams({ [keeps]: kept })}` : to
  }
  const name = t(`nav.groups.${group.id}`)
  return (
    <nav
      aria-label={name}
      className="min-w-0 shrink-0 rounded-2xl bg-sage p-2 text-white md:sticky md:top-28.5 md:flex md:h-[calc(100dvh-8.625rem)] md:w-60 md:flex-col md:self-start md:overflow-y-auto md:p-3"
    >
      <p className="hidden px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide md:block">
        {name}
      </p>
      <ul className="flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-visible">
        {group.items.map((item) => (
          <li key={item.id} className="shrink-0 md:max-h-16 md:flex-1">
            <NavLink
              to={address(item)}
              // Not marked on the pages below it when they have their own place in the menu.
              end={group.items.some((other) => other.to.startsWith(`${item.to}/`))}
              className={({ isActive }) =>
                `flex h-full items-center gap-3 rounded-xl px-3 py-2 text-sm md:text-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white ${
                  isActive ? 'bg-sage-dark' : 'hover:bg-sage-dark/50'
                }`
              }
            >
              <item.icon size={20} className="shrink-0" aria-hidden />
              {t(`nav.${item.id}`)}
            </NavLink>
          </li>
        ))}
      </ul>
      <Sprig className="mx-3 mb-2 mt-4 hidden h-14 shrink-0 self-start md:block" />
    </nav>
  )
}
