import { ArrowRight, Utensils } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { AmountBar } from '@/components/charts/AmountBar'
import { Card } from '@/components/ui/Card'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Pill } from '@/components/ui/Pill'
import { formatNumber } from '@/lib/numbers'
import { MealForm } from './MealForm'
import { MEAL_TYPES, withEaten } from './api'
import type { Meal, MealType } from './api'
import { useMealMutations, useMealWeek, useRecipes } from './hooks'

/** Meals that have a line even before something is planned. */
const MAIN: MealType[] = ['BREAKFAST', 'LUNCH', 'DINNER']

/** The meals of today on the home screen, to tick and to add. */
export function MealsToday({ date }: { date: string }) {
  const { t, i18n } = useTranslation()
  const { data, error } = useMealWeek(date)
  const recipes = useRecipes()
  const { saveMeal } = useMealMutations()
  const [form, setForm] = useState<{ meal?: Meal; mealType?: MealType } | null>(null)
  const day = data?.days.find((d) => d.date === date)
  const eaten = day?.eaten.calories ?? 0
  const target = data?.targets?.calories ?? null
  const number = (value: number) => formatNumber(value, i18n.language)

  return (
    <Card
      title={t('meals.today')}
      icon={Utensils}
      action={
        <Link to="/meals" className="shrink-0 text-sm text-muted hover:underline">
          {t('meals.open')}
        </Link>
      }
    >
      <div className="space-y-3">
        <AmountBar
          label={t('meals.sum.eaten')}
          text={
            target === null
              ? `${number(eaten)} ${t('meals.kcal')}`
              : t('meals.ofTarget', {
                  done: number(eaten),
                  target: number(target),
                  unit: t('meals.kcal'),
                })
          }
          value={eaten}
          target={target}
        />
        {day && (
          <ul className="text-sm">
            {MEAL_TYPES.map((type) => {
              const name = t(`meals.types.${type}`)
              const meals = day.entries.filter((m) => m.mealType === type)
              if (meals.length === 0) {
                return (
                  MAIN.includes(type) && (
                    <li key={type} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => setForm({ mealType: type })}
                        className="ml-7 text-left text-muted hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                      >
                        {t('meals.nothing', { name })}
                      </button>
                    </li>
                  )
                )
              }
              return meals.map((meal) => (
                <li key={meal.id} className="flex items-start gap-2.5 py-1.5">
                  <input
                    type="checkbox"
                    className="mt-px size-4.5 shrink-0"
                    aria-label={t('meals.markEaten', { name: meal.name })}
                    checked={meal.eaten}
                    disabled={saveMeal.isPending}
                    onChange={() =>
                      saveMeal.mutate({ id: meal.id, input: withEaten(meal, !meal.eaten) })
                    }
                  />
                  <button
                    type="button"
                    className="min-w-0 flex-1 break-words text-left hover:underline"
                    onClick={() => setForm({ meal })}
                  >
                    <span className="text-muted">{name}:</span> {meal.name}
                  </button>
                </li>
              ))
            })}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Pill onClick={() => setForm({})}>+ {t('meals.addMeal')}</Pill>
          <Link
            to="/meals/shopping"
            className="flex items-center gap-1 text-sm text-accent underline underline-offset-2 hover:text-accent-strong"
          >
            {t('meals.shopping')}
            <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
        <ErrorNote error={error ?? recipes.error ?? saveMeal.error} />
      </div>
      {form && (
        <MealForm
          {...form}
          date={date}
          recipes={recipes.data ?? []}
          onClose={() => setForm(null)}
        />
      )}
    </Card>
  )
}
