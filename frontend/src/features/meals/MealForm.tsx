import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { MacroFields } from './MacroFields'
import { fromMacroDraft, toMacroDraft } from './macroDraft'
import { MEAL_TYPES } from './api'
import type { Meal, MealType, Recipe } from './api'
import { useMealMutations } from './hooks'

interface Props {
  /** The meal being edited; absent when adding one. */
  meal?: Meal
  /** Chosen at first for a new meal. */
  mealType?: MealType
  /** A new meal is already eaten. */
  eaten?: boolean
  date: string
  recipes: Recipe[]
  onClose: () => void
}

export function MealForm({
  meal,
  mealType: initialType,
  eaten: initialEaten = false,
  date: initialDate,
  recipes,
  onClose,
}: Props) {
  const { t } = useTranslation()
  const { saveMeal, removeMeal } = useMealMutations()
  const [date, setDate] = useState(initialDate)
  const [mealType, setMealType] = useState<MealType>(meal?.mealType ?? initialType ?? 'BREAKFAST')
  const [recipeId, setRecipeId] = useState(meal?.recipeId ?? '')
  const [text, setText] = useState(meal && !meal.recipeId ? meal.name : '')
  const [macros, setMacros] = useState(() => toMacroDraft(meal?.recipeId ? null : meal?.macros))
  const [servings, setServings] = useState(String(meal?.servings ?? 1))
  const [eaten, setEaten] = useState(meal?.eaten ?? initialEaten)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const what = recipeId
      ? { recipeId, text: null, macros: null }
      : { recipeId: null, text, macros: fromMacroDraft(macros) }
    saveMeal.mutate(
      { id: meal?.id, input: { date, mealType, servings: Number(servings), eaten, ...what } },
      { onSuccess: onClose },
    )
  }

  return (
    <Drawer title={t(meal ? 'meals.editMeal' : 'meals.addMeal')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('meals.date')}>
            {(p) => (
              <Input
                {...p}
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            )}
          </Field>
          <Field label={t('meals.mealType')}>
            {(p) => (
              <Select
                {...p}
                value={mealType}
                onChange={(e) => setMealType(e.target.value as MealType)}
              >
                {MEAL_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(`meals.types.${type}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        {recipes.length > 0 && (
          <Field label={t('meals.recipe')}>
            {(p) => (
              <Select {...p} value={recipeId} onChange={(e) => setRecipeId(e.target.value)}>
                <option value="">{t('meals.noRecipe')}</option>
                {recipes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        )}
        {!recipeId && (
          <>
            <Field label={t('meals.what')}>
              {(p) => (
                <Input
                  {...p}
                  autoFocus={!meal}
                  required
                  pattern=".*\S.*"
                  maxLength={200}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              )}
            </Field>
            <MacroFields legend={t('meals.perServing')} value={macros} onChange={setMacros} />
          </>
        )}
        <Field label={t('meals.servings')}>
          {(p) => (
            <Input
              {...p}
              type="number"
              required
              min={0.25}
              max={20}
              step={0.25}
              value={servings}
              onChange={(e) => setServings(e.target.value)}
            />
          )}
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4"
            checked={eaten}
            onChange={(e) => setEaten(e.target.checked)}
          />
          <span>
            {t('meals.eaten')}
            <span className="block text-xs text-muted">{t('meals.eatenHint')}</span>
          </span>
        </label>
        <ErrorNote error={saveMeal.error ?? removeMeal.error} />
        <div className="flex flex-wrap justify-between gap-2">
          <FormActions save={t('save.meal')} busy={saveMeal.isPending} onCancel={onClose} />
          {meal && (
            <Button
              type="button"
              variant="secondary"
              disabled={removeMeal.isPending}
              onClick={() => removeMeal.mutate(meal.id, { onSuccess: onClose })}
            >
              {t('meals.removeMeal')}
            </Button>
          )}
        </div>
      </form>
    </Drawer>
  )
}
