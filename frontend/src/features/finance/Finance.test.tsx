import type { ComponentProps } from 'react'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { categoriesApi } from '@/features/tasks/api'
import type { Category } from '@/features/tasks/types'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import FinancePage from './FinancePage'
import { MoneyCard } from './MoneyCard'
import { financeApi } from './api'
import type { Bill, FinanceMonth, SavingsGoal, Transaction } from './api'
import { changePercent, formatMoney } from './money'

const TODAY = new Intl.DateTimeFormat('en-CA', { timeZone: sampleMe.timeZone }).format(new Date())

const groceries: Category = {
  id: 'groceries',
  kind: 'EXPENSE',
  systemKey: 'GROCERIES',
  name: null,
  color: '#6BA368',
  event: false,
  sortOrder: 0,
  usageCount: 1,
}
const transaction = (overrides: Partial<Transaction>): Transaction => ({
  id: 't1',
  type: 'EXPENSE',
  name: null,
  amount: 12.5,
  date: '2026-03-04',
  categoryId: 'groceries',
  notes: null,
  regular: false,
  ...overrides,
})
const month: FinanceMonth = {
  month: '2026-03',
  income: 2000,
  expenses: 1250.4,
  balance: 749.6,
  previousIncome: 0,
  previousExpenses: 1000,
  canSpend: null,
  byCategory: [{ categoryId: 'groceries', amount: 1250.4, percent: 100 }],
  days: [
    { date: '2026-03-03', spent: 0 },
    { date: '2026-03-04', spent: 12.5 },
  ],
  transactions: [
    transaction({}),
    transaction({ id: 't2', type: 'INCOME', name: 'Salary', amount: 2000, categoryId: null }),
  ],
}
const rent: Bill = {
  id: 'b1',
  type: 'EXPENSE',
  name: 'Rent',
  amount: 400,
  dueDay: 1,
  categoryId: null,
  dueDate: '2020-01-01',
  paid: false,
}
const loan: SavingsGoal = {
  id: 's1',
  kind: 'DEBT',
  name: 'Loan',
  targetAmount: 300,
  targetDate: null,
  monthlyAmount: 100,
  progress: {
    saved: 60,
    savedThisMonth: 60,
    remaining: 240,
    leftThisMonth: 40,
    finish: '2027-02',
    neededPerMonth: null,
  },
  entries: [{ id: 'e1', amount: 60, date: '2026-12-01' }],
}
const show = (query: string, tab?: ComponentProps<typeof FinancePage>['tab']) =>
  renderWithProviders(<FinancePage tab={tab} />, { route: `/finance?${query}` })

beforeEach(() => {
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(categoriesApi, 'list').mockImplementation(async (kind) =>
    kind === 'EXPENSE' ? [groceries] : [],
  )
  vi.spyOn(financeApi, 'month').mockResolvedValue(month)
  vi.spyOn(financeApi, 'saveTransaction').mockResolvedValue(transaction({}))
})
afterEach(() => vi.restoreAllMocks())

describe('money', () => {
  it('is written in the language of the user', () => {
    expect(formatMoney(749.6, 'EUR', 'bg').replace(/\s/g, ' ')).toBe('749,60 €')
    expect(formatMoney(2000, 'EUR', 'en')).toBe('€2,000')
  })

  it('has no change without an earlier amount', () => {
    expect(changePercent(5, 0)).toBeNull()
    expect(changePercent(750, 1000)).toBe(-25)
  })
})

describe('FinancePage', () => {
  it('shows the month and filters the transactions', async () => {
    show('month=2026-03')
    expect(await screen.findByText('€749.60')).toBeInTheDocument()
    expect(screen.getByText('+25% from last month')).toBeInTheDocument()
    expect(screen.getByText('1 day of 2')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Income' }))
    expect(screen.queryByRole('button', { name: 'Edit: Groceries' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Edit: Salary' })).toBeInTheDocument()
  })

  it('does not send an amount of zero and says why', async () => {
    show('month=2026-03')
    await userEvent.click(await screen.findByRole('button', { name: 'New income' }))
    const form = within(screen.getByRole('dialog'))
    const amount = form.getByLabelText<HTMLInputElement>('Amount')
    await userEvent.type(amount, '0')
    await userEvent.click(form.getByRole('button', { name: 'Save income' }))

    expect(amount.validationMessage).toBe('Enter an amount above 0.')
    expect(financeApi.saveTransaction).not.toHaveBeenCalled()

    await userEvent.type(amount, ',5')
    expect(amount.validationMessage).toBe('')
  })

  it('edits a transaction', async () => {
    show('month=2026-03')
    await userEvent.click(await screen.findByRole('button', { name: 'Edit: Groceries' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.clear(form.getByLabelText('Amount'))
    await userEvent.type(form.getByLabelText('Amount'), '9,90')
    await userEvent.click(form.getByRole('button', { name: 'Save expense' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(financeApi.saveTransaction).toHaveBeenCalledWith('t1', {
      type: 'EXPENSE',
      name: null,
      amount: 9.9,
      date: '2026-03-04',
      categoryId: 'groceries',
      notes: null,
    })
  })

  it('opens the form for income from the empty card', async () => {
    vi.spyOn(financeApi, 'bills').mockResolvedValue([])
    show('', 'bills')

    await userEvent.click(await screen.findByRole('button', { name: 'Add income' }))

    const form = within(screen.getByRole('dialog'))
    expect(form.getByRole('button', { name: 'Save income' })).toBeInTheDocument()
  })

  it('marks a bill as paid', async () => {
    vi.spyOn(financeApi, 'bills').mockResolvedValue([rent])
    const pay = vi.spyOn(financeApi, 'payBill').mockResolvedValue(transaction({}))
    show('', 'bills')
    await userEvent.click(await screen.findByRole('button', { name: 'Paid: Rent' }))
    expect(pay).toHaveBeenCalledWith('b1', { amount: 400, date: TODAY })
  })

  it('shows when a debt ends and takes a payment', async () => {
    vi.spyOn(financeApi, 'savings').mockResolvedValue([loan])
    const add = vi.spyOn(financeApi, 'addEntry').mockResolvedValue(loan)
    show('', 'savings')
    expect(await screen.findByText('Debt-free in February 2027')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Take out' })).not.toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Amount for Loan'), '40')
    await userEvent.click(screen.getByRole('button', { name: 'Pay back' }))
    expect(add).toHaveBeenCalledWith('s1', { amount: 40, date: TODAY })
  })

  it('sums the year', async () => {
    vi.spyOn(financeApi, 'year').mockResolvedValue([
      { month: '2026-01', income: 100, expenses: 40 },
      { month: '2026-02', income: 0, expenses: 30 },
      { month: '2026-03', income: 0, expenses: 0 },
    ])
    show('month=2026-03', 'year')
    expect(
      await screen.findByRole('img', { name: 'Income €100, expenses €70' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('row', { name: 'Total €100 €70 €30' })).toBeInTheDocument()
    expect(screen.queryByRole('row', { name: /March/ })).not.toBeInTheDocument()
  })
})

describe('MoneyCard', () => {
  it('says what can be spent and writes down an expense', async () => {
    const canSpend = { today: 24.5, month: 300, perDay: 30, spentToday: 5.5, daysLeft: 10 }
    renderWithProviders(<MoneyCard today={TODAY} value={{ canSpend, dueBills: [rent] }} />)
    expect(screen.getByText('€24.50')).toBeInTheDocument()
    expect(screen.getByText(/late since/)).toBeInTheDocument()

    await screen.findByRole('option', { name: 'Groceries' })
    await userEvent.type(screen.getByLabelText('How much did you spend?'), '3.20')
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'Groceries')
    await userEvent.click(screen.getByRole('button', { name: 'Add' }))
    expect(financeApi.saveTransaction).toHaveBeenCalledWith(undefined, {
      type: 'EXPENSE',
      name: null,
      amount: 3.2,
      date: TODAY,
      categoryId: 'groceries',
      notes: null,
    })
  })

  it('asks for the money of the month first', () => {
    renderWithProviders(<MoneyCard today={TODAY} value={{ canSpend: null, dueBills: [] }} />)
    expect(screen.getByText(/Add the money you have/)).toBeInTheDocument()
  })
})
