import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { DASHBOARD_KEY } from '@/features/dashboard/hooks'
import { CATEGORIES_KEY } from '@/features/tasks/hooks'
import { financeApi } from './api'
import type { BillInput, SavingsInput, TransactionInput } from './api'

export const FINANCE_KEY = ['finance'] as const

export const financeMonth = (month: string) => ({
  queryKey: [...FINANCE_KEY, 'month', month],
  queryFn: () => financeApi.month(month),
})
export const useFinanceMonth = (month: string) => useQuery(financeMonth(month))

export const financeYear = (year: number) => ({
  queryKey: [...FINANCE_KEY, 'year', year],
  queryFn: () => financeApi.year(year),
})
export const useFinanceYear = (year: number) => useQuery(financeYear(year))

export const useBills = () =>
  useQuery({ queryKey: [...FINANCE_KEY, 'bills'], queryFn: financeApi.bills })

export const useSavings = () =>
  useQuery({ queryKey: [...FINANCE_KEY, 'savings'], queryFn: financeApi.savings })

/** Every change of money moves the reports, the home screen and the category counts. */
function useMoneyMutation<T>(mutationFn: (input: T) => Promise<unknown>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all(
        [FINANCE_KEY, DASHBOARD_KEY, CATEGORIES_KEY].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey }),
        ),
      ),
  })
}

interface Save<T> {
  id?: string
  input: T
}
interface Move {
  id: string
  amount: number
  date: string
}

export const useSaveTransaction = () =>
  useMoneyMutation(({ id, input }: Save<TransactionInput>) => financeApi.saveTransaction(id, input))
export const useRemoveTransaction = () => useMoneyMutation(financeApi.removeTransaction)
export const useSaveBill = () =>
  useMoneyMutation(({ id, input }: Save<BillInput>) => financeApi.saveBill(id, input))
export const useRemoveBill = () => useMoneyMutation(financeApi.removeBill)
export const usePayBill = () =>
  useMoneyMutation(({ id, ...payment }: Move) => financeApi.payBill(id, payment))
export const useSaveSavings = () =>
  useMoneyMutation(({ id, input }: Save<SavingsInput>) => financeApi.saveSavings(id, input))
export const useRemoveSavings = () => useMoneyMutation(financeApi.removeSavings)
export const useAddEntry = () =>
  useMoneyMutation(({ id, ...entry }: Move) => financeApi.addEntry(id, entry))
export const useRemoveEntry = () =>
  useMoneyMutation(({ id, entryId }: { id: string; entryId: string }) =>
    financeApi.removeEntry(id, entryId),
  )
