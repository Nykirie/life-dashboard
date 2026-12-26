import { useMutation, useQueryClient } from '@tanstack/react-query'
import { LogOut, Settings } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom'
import { Sprig } from '@/components/ui/Sprig'
import { authApi, meApi } from '@/features/auth/api'
import { ME_KEY, useMe } from '@/features/auth/useMe'
import { AreaMenu } from './AreaMenu'
import { Island } from './Island'
import { navItemOf, settingsGroup, visibleGroups } from './navigation'

function LanguageSwitcher() {
  const { i18n, t } = useTranslation()
  const queryClient = useQueryClient()
  const change = useMutation({
    mutationFn: (locale: 'en' | 'bg') => meApi.update({ locale }),
    onSuccess: (me) => queryClient.setQueryData(ME_KEY, me),
  })
  const current = i18n.language

  return (
    <div
      role="group"
      aria-label={t('layout.language')}
      className="flex overflow-hidden rounded-xl border border-line"
    >
      {(['en', 'bg'] as const).map((locale) => (
        <button
          key={locale}
          type="button"
          aria-pressed={current === locale}
          onClick={() => {
            void i18n.changeLanguage(locale)
            change.mutate(locale)
          }}
          className={`px-3 py-1 text-sm uppercase ${current === locale ? 'bg-accent text-white' : 'bg-white'}`}
        >
          {locale}
        </button>
      ))}
    </div>
  )
}

export default function AppLayout() {
  const { t, i18n } = useTranslation()
  const { data: me } = useMe()
  const location = useLocation()
  const navigationType = useNavigationType()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const logout = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })

  // A chosen page starts from its top; "back" returns to where it was.
  useEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [location.pathname, navigationType])

  const groups = visibleGroups(me?.enabledModules ?? [])
  const current = navItemOf(location.pathname)
  const area = groups.find((g) => g.items.some((i) => i.id === current?.id))
  const settings = settingsGroup(me?.enabledModules ?? [])
  const settingsItem = settings.items.find((i) => i.to === location.pathname)
  const group = settingsItem ? settings : area
  const menu = group && group.items.length > 1 ? group : null
  const currentId = location.pathname === '/' ? 'home' : area?.id
  const title =
    location.pathname === '/'
      ? t('nav.dashboard')
      : settingsItem
        ? t(`nav.${settingsItem.id}`)
        : current
          ? t(`nav.${current.id}`)
          : t('app.name')

  return (
    <div className="flex min-h-screen flex-col">
      {/* In the middle of the header row (above it on a phone), in one place whether the page is scrolled or not. */}
      <div className="pointer-events-none sticky top-2 z-30 mt-2 md:top-5 md:mt-5 flex h-14 items-start justify-center px-2">
        <Island groups={groups} currentId={currentId} title={title} />
      </div>
      <header className="mx-auto w-full max-w-[110rem] px-4 md:-mt-15.5 md:px-6 xl:px-10">
        <div className="flex h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 shadow-xs md:px-5">
          {/* The island is wider in Bulgarian and leaves less room. */}
          <span
            className={`whitespace-nowrap font-logo text-2xl font-bold !leading-normal text-accent md:text-3xl ${i18n.language === 'bg' ? '' : 'xl:text-4xl'}`}
          >
            {t('app.name')}
          </span>
          <div className="flex shrink-0 items-center gap-1.5">
            <LanguageSwitcher />
            <NavLink
              to="/settings"
              aria-label={t('nav.settings')}
              title={t('nav.settings')}
              className={({ isActive }) =>
                `rounded-full p-2 focus-visible:outline-2 focus-visible:outline-accent ${isActive ? 'bg-sage-soft' : 'hover:bg-soft'}`
              }
            >
              <Settings size={18} aria-hidden />
            </NavLink>
            <button
              type="button"
              aria-label={t('nav.logout')}
              title={t('nav.logout')}
              onClick={() => logout.mutate()}
              className="rounded-full p-2 hover:bg-soft focus-visible:outline-2 focus-visible:outline-accent"
            >
              <LogOut size={18} aria-hidden />
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-[110rem] flex-1 flex-col gap-5 px-4 pt-5 md:flex-row md:gap-8 md:px-6 xl:px-10">
        {menu && <AreaMenu group={menu} />}
        {/* A page marked with data-fill takes the height that is left on the screen. */}
        <main className="w-full min-w-0 flex-1 has-[>[data-fill]]:flex has-[>[data-fill]]:flex-col">
          {/* Where the menu marks the page, its name is only for screen readers. */}
          <h1
            className={
              location.pathname === '/' || menu
                ? 'sr-only'
                : 'mb-5 text-2xl font-medium md:mb-6 md:text-3xl'
            }
          >
            {title}
          </h1>
          <Outlet />
        </main>
      </div>
      {/* Under the whole page, so it is in line with the island. */}
      <footer className="flex items-center justify-center gap-3 py-6 text-sm text-muted">
        <Sprig className="h-6 text-accent" />
        {t('layout.motto')}
      </footer>
    </div>
  )
}
