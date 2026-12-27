import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Drawer } from '@/components/ui/Drawer'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { Field, Input, Select, Textarea } from '@/components/ui/Field'
import { FormActions } from '@/components/ui/FormActions'
import { ImagePicker } from '@/features/files/ImagePicker'
import type { PickedImage } from '@/features/files/api'
import { numberText, parseNumber } from '@/lib/numbers'
import { MacroFields } from './MacroFields'
import { fromMacroDraft, toMacroDraft } from './macroDraft'
import { DIFFICULTIES } from './api'
import type { Recipe, RecipeInput } from './api'
import { useMealMutations } from './hooks'

export function RecipeFormDrawer({ recipe, onClose }: { recipe?: Recipe; onClose: () => void }) {
  const { t } = useTranslation()
  const { saveRecipe } = useMealMutations()
  const [fields, setFields] = useState({
    name: recipe?.name ?? '',
    url: recipe?.url ?? '',
    minutes: numberText(recipe?.cookingMinutes ?? null),
    difficulty: recipe?.difficulty ?? '',
    ingredients: recipe?.ingredients ?? '',
    instructions: recipe?.instructions ?? '',
  })
  const [macros, setMacros] = useState(() => toMacroDraft(recipe?.macros))
  const [image, setImage] = useState<PickedImage>(recipe?.imageFileId ?? null)
  const bind = (key: keyof typeof fields) => ({
    value: fields[key],
    onChange: (e: { target: { value: string } }) => setFields({ ...fields, [key]: e.target.value }),
  })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const form = {
      name: fields.name,
      url: fields.url.trim() || null,
      cookingMinutes: parseNumber(fields.minutes),
      difficulty: (fields.difficulty || null) as RecipeInput['difficulty'],
      macros: fromMacroDraft(macros),
      ingredients: fields.ingredients.trim() || null,
      instructions: fields.instructions.trim() || null,
      image,
    }
    saveRecipe.mutate({ id: recipe?.id, form }, { onSuccess: onClose })
  }

  return (
    <Drawer title={t(recipe ? 'meals.editRecipe' : 'meals.newRecipe')} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <Field label={t('meals.recipeName')}>
          {(p) => (
            <Input {...p} autoFocus required pattern=".*\S.*" maxLength={150} {...bind('name')} />
          )}
        </Field>
        <Field label={t('meals.ingredients')}>
          {(p) => <Textarea {...p} rows={5} maxLength={10000} {...bind('ingredients')} />}
        </Field>
        <Field label={t('meals.instructions')}>
          {(p) => <Textarea {...p} rows={5} maxLength={20000} {...bind('instructions')} />}
        </Field>
        <MacroFields legend={t('meals.perServing')} value={macros} onChange={setMacros} />
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('meals.minutes')}>
            {(p) => <Input {...p} type="number" min={1} max={1440} {...bind('minutes')} />}
          </Field>
          <Field label={t('meals.difficulty')}>
            {(p) => (
              <Select {...p} {...bind('difficulty')}>
                <option value="">—</option>
                {DIFFICULTIES.map((d) => (
                  <option key={d} value={d}>
                    {t(`meals.difficulties.${d}`)}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <Field label={t('meals.url')}>
          {(p) => (
            <Input
              {...p}
              type="url"
              pattern="[hH][tT][tT][pP][sS]?://.+"
              placeholder="https://"
              maxLength={500}
              {...bind('url')}
            />
          )}
        </Field>
        <ImagePicker value={image} onChange={setImage} />
        <ErrorNote error={saveRecipe.error} />
        <FormActions save={t('save.recipe')} busy={saveRecipe.isPending} onCancel={onClose} />
      </form>
    </Drawer>
  )
}
