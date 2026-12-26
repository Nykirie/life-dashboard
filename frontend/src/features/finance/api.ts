import { apiRequest } from '@/lib/apiClient'

export type TransactionType = 'INCOME' | 'EXPENSE'

export interface TransactionInput {
  type: TransactionType
  /** Without a name it is shown under its category. */
  name: string | null
  amount: number
  date: string
  categoryId: string | null
  notes: string | null
}

export interface Transaction extends TransactionInput {
  id: string
  /** The payment of a bill. */
  regular: boolean
}

export interface BillInput {
  type: TransactionType
  name: string
  amount: number
  dueDay: number
  categoryId: string | null
}

export interface Bill extends BillInput {
  id: string
  /** In the current month. */
  dueDate: string
  paid: boolean
}

/** What is left after bills and savings; the amounts can be negative. */
export interface CanSpend {
  today: number
  month: number
  perDay: number
  spentToday: number
  daysLeft: number
}

export interface FinanceMonth {
  month: string
  income: number
  expenses: number
  balance: number
  previousIncome: number
  previousExpenses: number
  /** null for other months, and until there is income. */
  canSpend: CanSpend | null
  byCategory: { categoryId: string | null; amount: number; percent: number }[]
  /** Days since the first transaction, up to today; `spent` leaves out bills. */
  days: { date: string; spent: number }[]
  transactions: Transaction[]
}

export interface MonthTotals {
  month: string
  income: number
  expenses: number
}

export interface MoneyToday {
  canSpend: CanSpend | null
  dueBills: Bill[]
}

export type SavingsKind = 'SAVING' | 'DEBT'

export interface SavingsInput {
  kind: SavingsKind
  name: string
  targetAmount: number
  targetDate: string | null
  monthlyAmount: number | null
}

export interface SavingsGoal extends SavingsInput {
  id: string
  progress: {
    saved: number
    savedThisMonth: number
    remaining: number
    leftThisMonth: number
    /** The month it is reached, when a monthly amount is set. */
    finish: string | null
    neededPerMonth: number | null
  }
  entries: { id: string; amount: number; date: string }[]
}

const send = <T>(method: string, path: string, body?: unknown) =>
  apiRequest<T>(path, { method, body: body === undefined ? undefined : JSON.stringify(body) })
/** Creates without an id, otherwise rewrites the whole record. */
const save = <T>(path: string, id: string | undefined, input: unknown) =>
  id ? send<T>('PUT', `${path}/${id}`, input) : send<T>('POST', path, input)

export const financeApi = {
  month: (month: string) => apiRequest<FinanceMonth>(`/finance/month?month=${month}`),
  year: (year: number) => apiRequest<MonthTotals[]>(`/finance/year?year=${year}`),
  saveTransaction: (id: string | undefined, input: TransactionInput) =>
    save<Transaction>('/transactions', id, input),
  removeTransaction: (id: string) => send<void>('DELETE', `/transactions/${id}`),
  bills: () => apiRequest<Bill[]>('/bills'),
  saveBill: (id: string | undefined, input: BillInput) => save<Bill>('/bills', id, input),
  removeBill: (id: string) => send<void>('DELETE', `/bills/${id}`),
  payBill: (id: string, payment: { amount: number; date: string }) =>
    send<Transaction>('POST', `/bills/${id}/payments`, payment),
  savings: () => apiRequest<SavingsGoal[]>('/savings'),
  saveSavings: (id: string | undefined, input: SavingsInput) =>
    save<SavingsGoal>('/savings', id, input),
  removeSavings: (id: string) => send<void>('DELETE', `/savings/${id}`),
  /** A negative amount takes money out. */
  addEntry: (id: string, entry: { amount: number; date: string }) =>
    send<SavingsGoal>('POST', `/savings/${id}/entries`, entry),
  removeEntry: (id: string, entryId: string) =>
    send<SavingsGoal>('DELETE', `/savings/${id}/entries/${entryId}`),
}
