import { Navigate, useSearchParams } from 'react-router-dom'

/** An address from before: leads to the page that took its place. */
export default function MovedPage({ to, keeps }: { to: string; keeps?: string }) {
  const [params] = useSearchParams()
  const kept = keeps && params.get(keeps)
  return <Navigate to={kept ? `${to}?${new URLSearchParams({ [keeps]: kept })}` : to} replace />
}
