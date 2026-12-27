import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { KeyRound, SlidersHorizontal, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Field, Input, Select } from '@/components/ui/Field'
import { meApi } from '@/features/auth/api'
import type { Me } from '@/features/auth/api'
import { ME_KEY, useMe } from '@/features/auth/useMe'
import { errorMessage } from '@/lib/errors'
import { CategoriesSettings } from './CategoriesSettings'
import { Height } from './Height'
import { OptionalPages } from './OptionalPages'
import { PastDays } from './PastDays'

const CURRENCIES = ['EUR', 'USD', 'GBP', 'BGN', 'CHF']

const profileSchema = z.object({
  displayName: z.string().trim().min(1, 'validation.required').max(100),
})

const preferencesSchema = z.object({
  locale: z.enum(['en', 'bg']),
  timeZone: z.string().min(1),
  weekStart: z.enum(['MONDAY', 'SUNDAY']),
  currency: z.string().length(3),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'validation.required'),
    newPassword: z.string().min(10, 'validation.passwordMin').max(72, 'validation.passwordMax'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMismatch',
  })

function Status({ saved, error }: { saved: boolean; error: string | null }) {
  const { t } = useTranslation()
  if (error)
    return (
      <p role="alert" className="text-sm text-red-700">
        {error}
      </p>
    )
  return saved ? (
    <p role="status" className="text-sm text-green-800">
      {t('common.saved')}
    </p>
  ) : null
}

function ProfileForm({ me }: { me: Me }) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: me.displayName },
  })
  const save = useMutation({
    mutationFn: (v: z.infer<typeof profileSchema>) => meApi.update(v),
    onSuccess: (updated) => queryClient.setQueryData(ME_KEY, updated),
  })
  const nameError = formState.errors.displayName?.message

  return (
    <Card title={t('settings.profile')} icon={UserRound}>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-4" noValidate>
        <Field label={t('auth.email')}>{(p) => <Input value={me.email} readOnly {...p} />}</Field>
        <Field label={t('auth.displayName')} error={nameError ? t(nameError) : undefined}>
          {(p) => <Input {...p} {...register('displayName')} />}
        </Field>
        <Button type="submit" disabled={save.isPending}>
          {t('save.profile')}
        </Button>
        <Status saved={save.isSuccess} error={save.isError ? errorMessage(t, save.error) : null} />
      </form>
    </Card>
  )
}

function PreferencesForm({ me }: { me: Me }) {
  const { t, i18n } = useTranslation()
  const queryClient = useQueryClient()
  const zones = Intl.supportedValuesOf('timeZone')
  const { register, handleSubmit } = useForm({
    resolver: zodResolver(preferencesSchema),
    defaultValues: {
      locale: me.locale,
      timeZone: me.timeZone,
      weekStart: me.weekStart,
      currency: me.currency,
    },
  })
  const save = useMutation({
    mutationFn: (v: z.infer<typeof preferencesSchema>) => meApi.update(v),
    onSuccess: (updated) => {
      queryClient.setQueryData(ME_KEY, updated)
      void i18n.changeLanguage(updated.locale)
    },
  })

  return (
    <Card title={t('settings.preferences')} icon={SlidersHorizontal}>
      <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t('settings.language')}>
            {(p) => (
              <Select {...p} {...register('locale')}>
                <option value="en">English</option>
                <option value="bg">Български</option>
              </Select>
            )}
          </Field>
          <Field label={t('settings.timeZone')}>
            {(p) => (
              <Select {...p} {...register('timeZone')}>
                {(zones.includes(me.timeZone) ? zones : [me.timeZone, ...zones]).map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label={t('settings.weekStart')}>
            {(p) => (
              <Select {...p} {...register('weekStart')}>
                <option value="MONDAY">{t('settings.monday')}</option>
                <option value="SUNDAY">{t('settings.sunday')}</option>
              </Select>
            )}
          </Field>
          <Field label={t('settings.currency')}>
            {(p) => (
              <Select {...p} {...register('currency')}>
                {(CURRENCIES.includes(me.currency) ? CURRENCIES : [me.currency, ...CURRENCIES]).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ),
                )}
              </Select>
            )}
          </Field>
        </div>
        <Button type="submit" disabled={save.isPending}>
          {t('save.preferences')}
        </Button>
        <Status saved={save.isSuccess} error={save.isError ? errorMessage(t, save.error) : null} />
      </form>
    </Card>
  )
}

function PasswordForm() {
  const { t } = useTranslation()
  const { register, handleSubmit, reset, formState } = useForm({
    resolver: zodResolver(passwordSchema),
  })
  const change = useMutation({
    mutationFn: (v: z.infer<typeof passwordSchema>) =>
      meApi.changePassword(v.currentPassword, v.newPassword),
    onSuccess: () => reset(),
  })
  const err = (name: 'currentPassword' | 'newPassword' | 'confirmPassword') => {
    const message = formState.errors[name]?.message
    return message ? t(message) : undefined
  }

  return (
    <Card title={t('settings.changePassword')} icon={KeyRound}>
      <form onSubmit={handleSubmit((v) => change.mutate(v))} className="space-y-4" noValidate>
        <Field label={t('settings.currentPassword')} error={err('currentPassword')}>
          {(p) => (
            <Input
              type="password"
              autoComplete="current-password"
              {...p}
              {...register('currentPassword')}
            />
          )}
        </Field>
        <Field label={t('settings.newPassword')} error={err('newPassword')}>
          {(p) => (
            <Input
              type="password"
              autoComplete="new-password"
              {...p}
              {...register('newPassword')}
            />
          )}
        </Field>
        <Field label={t('auth.confirmPassword')} error={err('confirmPassword')}>
          {(p) => (
            <Input
              type="password"
              autoComplete="new-password"
              {...p}
              {...register('confirmPassword')}
            />
          )}
        </Field>
        <Button type="submit" disabled={change.isPending}>
          {t('settings.changePassword')}
        </Button>
        <Status
          saved={change.isSuccess}
          error={change.isError ? errorMessage(t, change.error) : null}
        />
      </form>
    </Card>
  )
}

export function AccountPage() {
  const { data: me } = useMe()
  if (!me) return null
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <ProfileForm me={me} />
      <PasswordForm />
    </div>
  )
}

export function PreferencesPage() {
  const { data: me } = useMe()
  if (!me) return null
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <OptionalPages me={me} />
        <PastDays me={me} />
        <Height me={me} />
      </div>
      <PreferencesForm key={me.locale} me={me} />
    </div>
  )
}

export function CategoriesPage() {
  const { data: me } = useMe()
  if (!me) return null
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* The two short lists share a column beside the long one. */}
      <div className="min-w-0 space-y-5">
        {me.enabledModules.includes('tasks') && <CategoriesSettings />}
        {me.enabledModules.includes('finance') && <CategoriesSettings kind="INCOME" />}
      </div>
      {me.enabledModules.includes('finance') && <CategoriesSettings kind="EXPENSE" />}
    </div>
  )
}
