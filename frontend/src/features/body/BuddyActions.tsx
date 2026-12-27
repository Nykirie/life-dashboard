import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Pill } from '@/components/ui/Pill'
import { LogWorkout } from '@/features/fitness/LogWorkout'
import type { TrainingItem } from '@/features/fitness/api'
import { MealForm } from '@/features/meals/MealForm'
import { withEaten } from '@/features/meals/api'
import type { Meal, MealType } from '@/features/meals/api'
import { useMealMutations, useRecipes } from '@/features/meals/hooks'
import { MAX_WATER_ML } from './api'
import type { BodyDay } from './api'
import { useBottle } from './bottle'
import { useSaveBody } from './hooks'

/** One more bottle for today. Works also when the past days are locked, like the Dashboard. */
export function DrinkAction({ body }: { body: BodyDay }) {
  const { t } = useTranslation()
  const save = useSaveBody()
  const [bottle] = useBottle()
  return (
    <>
      <Pill
        onClick={() =>
          save.mutate({ ...body, waterMl: Math.min(MAX_WATER_ML, body.waterMl + bottle) })
        }
      >
        {t('body.buddy.drink')}
      </Pill>
      <ErrorNote error={save.error} />
    </>
  )
}

const mealAt = (hour: number): MealType =>
  hour < 11 ? 'BREAKFAST' : hour < 16 ? 'LUNCH' : hour < 18 ? 'SNACK' : 'DINNER'

interface EatProps {
  date: string
  hour: number
  entries: Meal[]
}

/** Ticks the next planned meal, or adds what was just eaten. */
export function EatAction({ date, hour, entries }: EatProps) {
  const { t } = useTranslation()
  const recipes = useRecipes()
  const { saveMeal } = useMealMutations()
  const [adding, setAdding] = useState(false)
  const next = entries.find((meal) => !meal.eaten)
  return (
    <>
      {next && (
        <Pill
          disabled={saveMeal.isPending}
          onClick={() => saveMeal.mutate({ id: next.id, input: withEaten(next, true) })}
        >
          {t('body.buddy.ate', { name: next.name })}
        </Pill>
      )}
      <Pill onClick={() => setAdding(true)}>{t('meals.addMeal')}</Pill>
      <ErrorNote error={saveMeal.error ?? recipes.error} />
      {adding && (
        <MealForm
          eaten
          mealType={mealAt(hour)}
          date={date}
          recipes={recipes.data ?? []}
          onClose={() => setAdding(false)}
        />
      )}
    </>
  )
}

/** Opens the planned workout with what is already known about it. */
export function TrainAction({ item, today }: { item: TrainingItem; today: string }) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  return (
    <>
      <Pill onClick={() => setOpen(true)}>{t('fitness.log')}</Pill>
      {open && <LogWorkout today={today} item={item} onClose={() => setOpen(false)} />}
    </>
  )
}
