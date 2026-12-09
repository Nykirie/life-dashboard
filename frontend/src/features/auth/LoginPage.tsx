import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { errorMessage } from '@/lib/errors'
import { authApi, meApi } from './api'
import { ME_KEY, useMe } from './useMe'

const schema = z.object({
  email: z.string().min(1, 'validation.required'),
  password: z.string().min(1, 'validation.required'),
})
type Values = z.infer<typeof schema>

export default function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const { data: me } = useMe()
  const { data: config } = useQuery({ queryKey: ['auth-config'], queryFn: authApi.config })
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  const { register, handleSubmit, formState } = useForm<Values>({ resolver: zodResolver(schema) })
  const login = useMutation({
    mutationFn: async (values: Values) => {
      await authApi.login(values.email, values.password)
      await queryClient.fetchQuery({ queryKey: ME_KEY, queryFn: meApi.get, staleTime: 0 })
    },
    onSuccess: () => navigate(from, { replace: true }),
  })

  if (me) return <Navigate to={from} replace />

  return (
    <main className="mx-auto mt-16 w-full max-w-sm space-y-6 p-4">
      <h1 className="text-2xl font-semibold">{t('app.name')}</h1>
      <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4" noValidate>
        <Field
          label={t('auth.email')}
          error={formState.errors.email && t(formState.errors.email.message!)}
        >
          {(p) => <Input type="email" autoComplete="username" {...p} {...register('email')} />}
        </Field>
        <Field
          label={t('auth.password')}
          error={formState.errors.password && t(formState.errors.password.message!)}
        >
          {(p) => (
            <Input
              type="password"
              autoComplete="current-password"
              {...p}
              {...register('password')}
            />
          )}
        </Field>
        {login.isError && (
          <p role="alert" className="text-sm text-red-700">
            {errorMessage(t, login.error)}
          </p>
        )}
        <Button type="submit" disabled={login.isPending} className="w-full">
          {t('auth.login')}
        </Button>
      </form>
      {config?.registrationEnabled && (
        <p className="text-sm">
          <Link to="/register" className="underline">
            {t('auth.createAccount')}
          </Link>
        </p>
      )}
    </main>
  )
}
