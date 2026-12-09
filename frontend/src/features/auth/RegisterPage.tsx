import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import NotFoundPage from '@/app/NotFoundPage'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { errorMessage } from '@/lib/errors'
import { authApi, meApi } from './api'
import { ME_KEY } from './useMe'

const schema = z
  .object({
    email: z.email('validation.email'),
    displayName: z.string().trim().min(1, 'validation.required').max(100),
    password: z.string().min(10, 'validation.passwordMin').max(72, 'validation.passwordMax'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordMismatch',
  })
type Values = z.infer<typeof schema>

export default function RegisterPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: config, isPending } = useQuery({
    queryKey: ['auth-config'],
    queryFn: authApi.config,
  })
  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) })
  const signUp = useMutation({
    mutationFn: async (v: Values) => {
      await authApi.register(v.email, v.displayName, v.password)
      await queryClient.fetchQuery({ queryKey: ME_KEY, queryFn: meApi.get, staleTime: 0 })
    },
    onSuccess: () => navigate('/', { replace: true }),
  })

  if (isPending) return <p className="p-6">{t('common.loading')}</p>
  if (!config?.registrationEnabled) return <NotFoundPage />

  const err = (name: keyof Values) => {
    const message = formState.errors[name]?.message
    return message ? t(message) : undefined
  }

  return (
    <main className="mx-auto mt-16 w-full max-w-sm space-y-6 p-4">
      <h1 className="text-2xl font-semibold">{t('auth.createAccount')}</h1>
      <form onSubmit={handleSubmit((v) => signUp.mutate(v))} className="space-y-4" noValidate>
        <Field label={t('auth.email')} error={err('email')}>
          {(p) => <Input type="email" autoComplete="username" {...p} {...register('email')} />}
        </Field>
        <Field label={t('auth.displayName')} error={err('displayName')}>
          {(p) => <Input autoComplete="name" {...p} {...register('displayName')} />}
        </Field>
        <Field label={t('auth.password')} error={err('password')}>
          {(p) => (
            <Input type="password" autoComplete="new-password" {...p} {...register('password')} />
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
        {signUp.isError && (
          <p role="alert" className="text-sm text-red-700">
            {errorMessage(t, signUp.error)}
          </p>
        )}
        <Button type="submit" disabled={signUp.isPending} className="w-full">
          {t('auth.createAccount')}
        </Button>
      </form>
      <Link to="/login" className="text-sm underline">
        {t('auth.backToLogin')}
      </Link>
    </main>
  )
}
