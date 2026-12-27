import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { meApi } from '@/features/auth/api'
import { renderWithProviders, sampleMe } from '@/test/renderApp'
import { ExerciseRows } from './ExerciseRows'
import { SavedExercises } from './SavedExercises'
import { fitnessApi } from './api'
import type { Exercise } from './api'

const exercise = (name: string, change: Partial<Exercise> = {}): Exercise => ({
  id: name,
  name,
  mainMuscle: 'CHEST',
  equipment: 'BARBELL',
  sets: 4,
  reps: 8,
  unit: 'REPS',
  howTo: null,
  howToEn: 'Lower it slowly.',
  ...change,
})
let list: Exercise[] = []

beforeEach(() => {
  list = [
    exercise('Bench press'),
    exercise('Plank', { mainMuscle: 'CORE', unit: 'SECONDS', sets: 3, reps: 45 }),
  ]
  vi.spyOn(meApi, 'get').mockResolvedValue(sampleMe)
  vi.spyOn(fitnessApi, 'exercises').mockImplementation(async () => list)
  vi.spyOn(fitnessApi, 'exerciseMuscles').mockResolvedValue([
    { name: 'Bench press', muscles: ['CHEST', 'TRICEPS'] },
    { name: 'Plank', muscles: ['CORE'] },
  ])
  vi.spyOn(fitnessApi, 'names').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'progress').mockResolvedValue([])
  vi.spyOn(fitnessApi, 'plans').mockResolvedValue([
    {
      id: 'a',
      programId: 'g',
      name: 'Day 1',
      exercises: [{ name: 'Squat', sets: 4, reps: 12 }],
      weekdays: [],
    },
  ])
})
afterEach(() => vi.restoreAllMocks())

describe('SavedExercises', () => {
  it('lists the exercises by main muscle, apart from those only in a program', async () => {
    renderWithProviders(<SavedExercises />)

    const chest = within(await screen.findByRole('region', { name: 'Chest' }))
    await userEvent.click(chest.getByRole('button', { name: /^Bench press/ }))
    expect(chest.getByText('Lower it slowly.')).toBeInTheDocument()
    expect(screen.getByText('Only in your programs')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Squat/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete Squat' })).not.toBeInTheDocument()
  })

  it('deletes an exercise and puts it back', async () => {
    const remove = vi.spyOn(fitnessApi, 'removeExercise').mockImplementation(async (id) => {
      list = list.filter((e) => e.id !== id)
    })
    const save = vi.spyOn(fitnessApi, 'saveExercise').mockResolvedValue(exercise('Bench press'))
    renderWithProviders(<SavedExercises />)

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Bench press' }))
    expect(remove.mock.calls[0][0]).toBe('Bench press')
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Delete Bench press' })).not.toBeInTheDocument(),
    )
    await userEvent.click(screen.getByRole('button', { name: 'Put it back' }))
    expect(save.mock.calls[0][1]).toMatchObject({
      name: 'Bench press',
      muscles: ['CHEST', 'TRICEPS'],
      sets: 4,
    })
  })

  it('adds a new exercise', async () => {
    const save = vi.spyOn(fitnessApi, 'saveExercise').mockResolvedValue(exercise('Hip thrust'))
    renderWithProviders(<SavedExercises />)

    await userEvent.click(await screen.findByRole('button', { name: 'New exercise' }))
    const form = within(screen.getByRole('dialog'))
    await userEvent.type(form.getByLabelText('Name'), 'Hip thrust')
    await userEvent.selectOptions(form.getByLabelText('Main muscle'), 'GLUTES')
    await userEvent.click(form.getByRole('button', { name: 'Save exercise' }))
    await waitFor(() => expect(save).toHaveBeenCalled())
    expect(save.mock.calls[0]).toEqual([
      undefined,
      {
        name: 'Hip thrust',
        translation: null,
        muscles: ['GLUTES'],
        equipment: 'DUMBBELL',
        sets: 3,
        reps: 12,
        unit: 'REPS',
        howTo: null,
        howToEn: null,
      },
    ])
  })

  it('corrects the muscles and takes a second name', async () => {
    const saveMuscles = vi
      .spyOn(fitnessApi, 'saveExerciseMuscles')
      .mockImplementation(async (input) => input)
    const saveName = vi.spyOn(fitnessApi, 'saveName').mockResolvedValue()
    renderWithProviders(<SavedExercises />)

    await userEvent.click(await screen.findByRole('button', { name: /^Bench press/ }))
    await userEvent.type(screen.getByLabelText('Name in Bulgarian'), 'Лежанка{Enter}')
    expect(saveName.mock.calls[0][0]).toEqual({ name: 'Bench press', translation: 'Лежанка' })
    await userEvent.click(screen.getByRole('button', { name: 'Triceps' }))
    expect(saveMuscles.mock.calls[0][0]).toEqual({ name: 'Bench press', muscles: ['CHEST'] })
  })
})

describe('ExerciseRows', () => {
  it('fills a row from the list, held for a time', async () => {
    const onChange = vi.fn()
    renderWithProviders(<ExerciseRows rows={[]} onChange={onChange} knownNames={[]} />)

    await userEvent.click(await screen.findByRole('button', { name: 'Choose from my exercises' }))
    await userEvent.click(screen.getByRole('button', { name: /^Abs/ }))
    await userEvent.click(screen.getByRole('button', { name: /^Plank.*3 × 45 sec/ }))
    expect(onChange.mock.calls[0][0]).toMatchObject([{ name: 'Plank', sets: '3', reps: '45' }])
  })
})
