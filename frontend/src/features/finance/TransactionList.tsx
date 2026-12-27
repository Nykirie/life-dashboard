import { Pencil, ReceiptText, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/Card'
import { Chip } from '@/components/ui/Chip'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { EmptyNote } from '@/components/ui/EmptyNote'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Input } from '@/components/ui/Field'
import { IconButton } from '@/components/ui/IconButton'
import { formatDay } from '@/features/tasks/dates'
import { useDateLocale } from '@/lib/useDateLocale'
import type { Transaction } from './api'
import { useRemoveTransaction } from './hooks'
import { useMoney } from './money'
import { useCategoryNames } from './useCategoryNames'

const FILTERS = ['ALL', 'EXPENSE', 'INCOME'] as const

interface Props {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  onAdd: () => void
}

export function TransactionList({ transactions, onEdit, onAdd }: Props) {
  const { t } = useTranslation()
  const locale = useDateLocale()
  const money = useMoney()
  const { nameOf, titleOf, colorOf } = useCategoryNames()
  const remove = useRemoveTransaction()
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL')
  const [search, setSearch] = useState('')
  const [deleting, setDeleting] = useState<Transaction | null>(null)

  const wanted = search.trim().toLowerCase()
  const shown = transactions.filter(
    (x) =>
      (filter === 'ALL' || x.type === filter) &&
      `${titleOf(x)} ${nameOf(x.categoryId)} ${x.notes ?? ''}`.toLowerCase().includes(wanted),
  )

  return (
    <Card title={t('finance.transactions')} icon={ReceiptText}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {FILTERS.map((x) => (
          <Chip key={x} on={filter === x} onClick={() => setFilter(x)}>
            {t(`finance.filters.${x}`)}
          </Chip>
        ))}
        <Input
          type="search"
          className="!w-auto min-w-36 flex-1"
          aria-label={t('finance.search')}
          placeholder={t('finance.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <ErrorNote error={remove.error} />
      {transactions.length === 0 ? (
        <EmptyNote
          text={t('finance.nothing')}
          action={t('finance.firstExpense')}
          onAction={onAdd}
        />
      ) : (
        shown.length === 0 && <p className="text-sm">{t('finance.noMatch')}</p>
      )}
      <ul className="divide-y divide-line text-sm">
        {shown.map((x) => (
          <li key={x.id} className="flex items-center gap-2 py-2">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: colorOf(x.categoryId) }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 break-words">
              {titleOf(x)}
              <span className="block text-xs text-muted">
                {formatDay(x.date, 'd MMM', locale)}
                {x.name && x.categoryId && ` · ${nameOf(x.categoryId)}`}
                {x.regular && ` · ${t('finance.regular')}`}
              </span>
            </span>
            <span className={`tabular-nums ${x.type === 'INCOME' ? 'font-semibold' : ''}`}>
              {x.type === 'INCOME' ? '+' : '−'}
              {money(x.amount)}
            </span>
            <span className="flex shrink-0">
              <IconButton
                icon={Pencil}
                label={t('finance.editNamed', { name: titleOf(x) })}
                onClick={() => onEdit(x)}
              />
              <IconButton
                icon={Trash2}
                label={t('finance.deleteNamed', { name: titleOf(x) })}
                onClick={() => setDeleting(x)}
              />
            </span>
          </li>
        ))}
      </ul>
      {deleting && (
        <ConfirmDialog
          title={t('finance.deleteTitle')}
          message={t(deleting.regular ? 'finance.deletePayment' : 'finance.deleteBody', {
            name: titleOf(deleting),
            amount: money(deleting.amount),
          })}
          confirmLabel={t('common.delete')}
          busy={remove.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => remove.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </Card>
  )
}
