import { useMutation, useQueryClient } from '@tanstack/react-query'
import { LayoutDashboard, LogOut, Menu, Settings, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { authApi, meApi } from '@/features/auth/api'
import { ME_KEY, useMe } from '@/features/auth/useMe'
import { QuickAdd } from './QuickAdd'
import { navGroups, routePath, visibleGroups } from './navigation'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${
    isActive ? 'bg-sand-200 font-semibold' : 'hover:bg-sand-100'
  }`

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
      className="flex overflow-hidden rounded-md border border-sand-200"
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
          className={`px-3 py-1 text-sm uppercase ${current === locale ? 'bg-brown-600 text-white' : 'bg-white'}`}
        >
          {locale}
        </button>
      ))}
    </div>
  )
}

export default function AppLayout() {
  const { t } = useTranslation()
  const { data: me } = useMe()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const logout = useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const groups = visibleGroups(me?.enabledModules ?? [])
  const current = navGroups
    .flatMap((g) => g.items)
    .find((i) => `${location.pathname}/`.startsWith(`${routePath(i)}/`))
  const title =
    location.pathname === '/'
      ? t('nav.dashboard')
      : location.pathname === '/settings'
        ? t('nav.settings')
        : location.pathname === '/thoughts'
          ? t('thoughts.title')
          : current
            ? t(`nav.${current.id}`)
            : t('app.name')

  return (
    <div className="min-h-screen md:flex">
      {open && (
        <button
          type="button"
          aria-label={t('layout.closeMenu')}
          className="fixed inset-0 z-20 bg-black/30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col gap-4 overflow-y-auto border-r border-sand-200 bg-sand-50 p-4 transition-transform md:static md:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold">{t('app.name')}</span>
          <button
            type="button"
            className="md:hidden"
            aria-label={t('layout.closeMenu')}
            onClick={() => setOpen(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label={t('layout.mainNavigation')} className="flex flex-1 flex-col gap-4">
          <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>
            <LayoutDashboard size={18} aria-hidden /> {t('nav.dashboard')}
          </NavLink>
          {groups.map((group) => (
            <div key={group.id}>
              <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wide text-brown-600">
                {t(`nav.groups.${group.id}`)}
              </p>
              {group.items.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.to}
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <item.icon size={18} aria-hidden /> {t(`nav.${item.id}`)}
                </NavLink>
              ))}
            </div>
          ))}
          <div className="mt-auto space-y-1">
            <NavLink to="/settings" className={linkClass} onClick={() => setOpen(false)}>
              <Settings size={18} aria-hidden /> {t('nav.settings')}
            </NavLink>
            <button
              type="button"
              onClick={() => logout.mutate()}
              className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-sand-100"
            >
              <LogOut size={18} aria-hidden /> {t('nav.logout')}
            </button>
          </div>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b border-sand-200 px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="md:hidden"
              aria-label={t('layout.openMenu')}
              onClick={() => setOpen(true)}
            >
              <Menu size={22} />
            </button>
            <h1 className="text-xl font-semibold">{title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {me?.enabledModules.includes('tasks') && <QuickAdd timeZone={me.timeZone} />}
            <LanguageSwitcher />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
