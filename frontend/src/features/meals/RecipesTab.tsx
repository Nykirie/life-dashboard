import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorNote } from '@/components/ui/ErrorNote'
import { IconButton } from '@/components/ui/IconButton'
import { fileUrl } from '@/features/files/api'
import { formatNumber } from '@/lib/numbers'
import { RecipeFormDrawer } from './RecipeFormDrawer'
import type { Recipe } from './api'
import { useMealMutations, useRecipes } from './hooks'

function RecipeCard({ recipe, onEdit, onDelete }: CardProps) {
  const { t, i18n } = useTranslation()
  const { macros } = recipe
  const facts = [
    recipe.cookingMinutes !== null && t('body.minutes', { count: recipe.cookingMinutes }),
    recipe.difficulty && t(`meals.difficulties.${recipe.difficulty}`),
    macros.calories !== null &&
      `${formatNumber(macros.calories, i18n.language)} ${t('meals.kcal')}`,
    macros.protein !== null &&
      t('meals.proteinShort', { value: formatNumber(macros.protein, i18n.language) }),
  ].filter(Boolean)
  return (
    <li className="overflow-hidden rounded-2xl border border-sand-200 bg-white text-sm">
      {recipe.imageFileId && (
        <img
          src={fileUrl(recipe.imageFileId)}
          alt=""
          loading="lazy"
          className="aspect-video w-full object-cover"
        />
      )}
      <div className="space-y-2 p-4">
        <div className="flex items-start gap-1">
          <h3 className="min-w-0 flex-1 break-words font-display text-lg leading-snug">
            {recipe.name}
          </h3>
          <IconButton
            icon={Pencil}
            label={t('fitness.editNamed', { name: recipe.name })}
            onClick={onEdit}
          />
          <IconButton
            icon={Trash2}
            label={t('fitness.deleteNamed', { name: recipe.name })}
            onClick={onDelete}
          />
        </div>
        {facts.length > 0 && <p className="text-brown-600">{facts.join(' · ')}</p>}
        {(['ingredients', 'instructions'] as const).map(
          (key) =>
            recipe[key] && (
              <details key={key}>
                <summary className="cursor-pointer">{t(`meals.show.${key}`)}</summary>
                <p className="mt-1 whitespace-pre-wrap break-words">{recipe[key]}</p>
              </details>
            ),
        )}
        {recipe.url && (
          <a
            href={recipe.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-brown-600 hover:underline"
          >
            <ExternalLink size={14} aria-hidden /> {t('meals.openUrl')}
          </a>
        )}
      </div>
    </li>
  )
}

interface CardProps {
  recipe: Recipe
  onEdit: () => void
  onDelete: () => void
}

export function RecipesTab() {
  const { t } = useTranslation()
  const { data: recipes = [], isPending, error } = useRecipes()
  const { removeRecipe } = useMealMutations()
  const [form, setForm] = useState<{ recipe?: Recipe } | null>(null)
  const [deleting, setDeleting] = useState<Recipe | null>(null)

  return (
    <div className="space-y-4">
      <Button className="inline-flex items-center gap-1" onClick={() => setForm({})}>
        <Plus size={16} aria-hidden /> {t('meals.newRecipe')}
      </Button>
      <ErrorNote error={error ?? removeRecipe.error} />
      {isPending && <p>{t('common.loading')}</p>}
      {!isPending && !error && recipes.length === 0 && (
        <p className="rounded-xl border border-dashed border-sand-200 p-6 text-center text-sm">
          {t('meals.noRecipes')}
        </p>
      )}
      <ul className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {recipes.map((recipe) => (
          <RecipeCard
            key={recipe.id}
            recipe={recipe}
            onEdit={() => setForm({ recipe })}
            onDelete={() => setDeleting(recipe)}
          />
        ))}
      </ul>
      {form && <RecipeFormDrawer recipe={form.recipe} onClose={() => setForm(null)} />}
      {deleting && (
        <ConfirmDialog
          title={t('meals.deleteRecipeTitle')}
          message={t('meals.deleteRecipeBody', { name: deleting.name })}
          confirmLabel={t('common.delete')}
          busy={removeRecipe.isPending}
          onCancel={() => setDeleting(null)}
          onConfirm={() => removeRecipe.mutate(deleting.id, { onSettled: () => setDeleting(null) })}
        />
      )}
    </div>
  )
}
