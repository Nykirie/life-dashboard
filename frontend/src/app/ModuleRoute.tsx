import type { ReactNode } from 'react'
import { useMe } from '@/features/auth/useMe'
import NotFoundPage from './NotFoundPage'

/** A module that is not in `enabledModules` behaves as if the route does not exist (SPEC 3.0). */
export default function ModuleRoute({ module, children }: { module: string; children: ReactNode }) {
  const { data: me } = useMe()
  return me?.enabledModules.includes(module) ? children : <NotFoundPage />
}
