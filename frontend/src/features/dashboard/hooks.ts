import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from './api'

export const DASHBOARD_KEY = ['dashboard'] as const

export const useDashboard = (date: string) =>
  useQuery({ queryKey: [...DASHBOARD_KEY, date], queryFn: () => dashboardApi.get(date) })
