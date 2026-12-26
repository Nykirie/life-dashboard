import { Copy, Eraser, Plus, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { formatDay } from '@/features/tasks/dates'
import { formatNumber } from '@/lib/numbers'
import { useDateLocale } from '@/lib/useDateLocale'
import { MealForm } from './MealForm'
import { TargetsForm } from './TargetsForm'
import { MEAL_TYPES } from './api'
import type { Meal } from './api'
import { useMealMutations, useMealWeek, useRecipes } from './hooks'

export function WeekTab({ weekStart, today }: { weekStart: string; today: string }) {
  const { t, i18n } = useTranslation()
  const locale = useDateLocale()
  const { data, isPending, error } = useMealWeek(weekStart)
  const recipes = useRecipes()
  const { saveMeal, copyPreviousWeek, clearWeek } = useMealMutations()
  const [form, setForm] = useState<{ meal?: Meal; date: string } | null>(null)
  const [targets, setTargets] = useState(false)
  const [clearing, setClearing] = useState(false)
  const number = (value: number | null) => formatNumber(value ?? 0, i18n.language)
  const empty = data?.days.every((d) => d.entries.length === 0)
  const goal = data?.targets?.calories ?? null

  const toggle = ({ id, date, mealType, recipeId, name, servings, eaten, macros }: Meal) =>
    saveMeal.mutate({
      id,
      input: {
        date,
        mealType,
        servings,
        eaten: !eaten,
        ...(recipeId
          ? { recipeId, text: null, macros: null }
          : { recipeId: null, text: name, macros }),
      },
    })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          className="inline-flex items-center gap-1.5"
          disabled={copyPreviousWeek.isPending}
          onClick={() => copyPreviousWeek.mutate(weekStart)}
        >
          <Copy size={16} aria-hidden /> {t('meals.copyWeek')}
        </Button>
        <Button
          variant="secondary"
          className="inline-flex items-center gap-1.5"
          disabled={!data || empty}
          onClick={() => setClearing(true)}
        >
          <Eraser size={16} aria-hidden /> {t('meals.clearWeek')}
        </Button>
        <Button
          variant="secondary"
          className="inline-flex items-center gap-1.5"
          disabled={!data}
          onClick={() => setTargets(true)}
        >
          <SlidersHorizontal size={16} aria-hidden /> {t('meals.targets')}
        </Button>
      </div>
      <ErrorNote
        error={
          error ?? recipes.error ?? saveMeal.error ?? copyPreviousWeek.error ?? clearWeek.error
        }
      />
      {isPending && <p>{t('common.loading')}</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-7 2xl:gap-3">
        {data?.days.map((day) => {
          const name = formatDay(day.date, 'EEEE, d MMM', locale)
          return (
            <section
              key={day.date}
              aria-label={name}
              className={`flex flex-col gap-3 rounded-xl border bg-white p-4 text-sm 2xl:p-3 ${
                day.date === today ? 'border-accent' : 'border-line'
              }`}
            >
              <h3>
                <span className="block font-medium text-base first-letter:uppercase">
                  {formatDay(day.date, 'EEEE', locale)}
                </span>
                <span className="text-muted">{formatDay(day.date, 'd MMM', locale)}</span>
              </h3>
              {MEAL_TYPES.map((type) => {
                const meals = day.entries.filter((m) => m.mealType === type)
                return (
                  meals.length > 0 && (
                    <div key={type}>
                      <h4 className="text-xs text-muted">{t(`meals.types.${type}`)}</h4>
                      <ul>
                        {meals.map((meal) => (
                          <li key={meal.id} className="flex items-start gap-2 py-1">
                            <input
                              type="checkbox"
                              className="mt-0.5 size-4 shrink-0"
                              aria-label={t('meals.markEaten', { name: meal.name })}
                              checked={meal.eaten}
                              disabled={saveMeal.isPending}
                              onChange={() => toggle(meal)}
                            />
                            <button
                              type="button"
                              className="min-w-0 flex-1 break-words text-left hover:underline"
                              onClick={() => setForm({ meal, date: day.date })}
                            >
                              {meal.name}
                              {meal.servings !== 1 && ` × ${number(meal.servings)}`}
                            </button>
                            {meal.total.calories !== null && (
                              <span className="shrink-0 tabular-nums text-muted">
                                {number(meal.total.calories)}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )
                )
              })}
              <button
                type="button"
                aria-label={t('meals.addOn', { day: name })}
                onClick={() => setForm({ date: day.date })}
                className="inline-flex items-center gap-1 self-start rounded text-muted hover:underline focus-visible:outline-2 focus-visible:outline-accent"
              >
                <Plus size={16} aria-hidden /> {t('meals.add')}
              </button>
              {day.entries.length > 0 && (
                <dl className="mt-auto space-y-0.5 border-t border-line pt-2 text-xs tabular-nums">
                  {(['planned', 'eaten'] as const).map((key) => (
                    <div key={key} className="flex flex-wrap justify-between gap-x-2">
                      <dt className="text-muted">{t(`meals.sum.${key}`)}</dt>
                      <dd>
                        {goal === null
                          ? `${number(day[key].calories)} ${t('meals.kcal')}`
                          : t('meals.ofTarget', {
                              done: number(day[key].calories),
                              target: number(goal),
                              unit: t('meals.kcal'),
                            })}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>
          )
        })}
      </div>

      {form && <MealForm {...form} recipes={recipes.data ?? []} onClose={() => setForm(null)} />}
      {targets && <TargetsForm targets={data?.targets ?? null} onClose={() => setTargets(false)} />}
      {clearing && (
        <ConfirmDialog
          title={t('meals.clearTitle')}
          message={t('meals.clearBody')}
          confirmLabel={t('meals.clearWeek')}
          busy={clearWeek.isPending}
          onCancel={() => setClearing(false)}
          onConfirm={() => clearWeek.mutate(weekStart, { onSettled: () => setClearing(false) })}
        />
      )}
    </div>
  )
}
