import { useState } from 'react'
import { createWorkout } from '../../api/client'
import { useNavigate } from 'react-router-dom'

function SetRow({ set, index, onChange, onRemove, canRemove }) {
  return (
    <div className="flex gap-2 items-center">
      <span className="text-xs text-gray-400 w-10 text-right shrink-0">Set {index + 1}</span>
      <input
        type="number"
        placeholder="kg"
        value={set.weight_kg}
        onChange={(e) => onChange(index, 'weight_kg', e.target.value)}
        className="w-20 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="number"
        placeholder="reps"
        value={set.reps}
        onChange={(e) => onChange(index, 'reps', e.target.value)}
        className="w-20 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="number"
        placeholder="RPE"
        step="0.5"
        min="1"
        max="10"
        value={set.rpe}
        onChange={(e) => onChange(index, 'rpe', e.target.value)}
        className="w-20 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        disabled={!canRemove}
        className="text-red-400 hover:text-red-600 text-lg leading-none disabled:opacity-0"
      >
        ×
      </button>
    </div>
  )
}

function ExerciseGroup({ exercise, exIndex, onChange, onRemove, canRemove }) {
  const updateSet = (setIndex, field, value) => {
    const updatedSets = [...exercise.sets]
    updatedSets[setIndex] = { ...updatedSets[setIndex], [field]: value }
    onChange(exIndex, 'sets', updatedSets)
  }

  const addSet = () => {
    onChange(exIndex, 'sets', [...exercise.sets, { weight_kg: '', reps: '', rpe: '' }])
  }

  const removeSet = (setIndex) => {
    onChange(exIndex, 'sets', exercise.sets.filter((_, i) => i !== setIndex))
  }

  return (
    <div className="border border-gray-200 rounded-lg p-3 space-y-2 bg-gray-50">
      <div className="flex gap-2 items-center">
        <input
          type="text"
          placeholder="Exercise name (e.g. Bench Press)"
          value={exercise.exercise_name}
          onChange={(e) => onChange(exIndex, 'exercise_name', e.target.value)}
          className="flex-1 rounded-lg border-gray-300 border px-3 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="button"
          onClick={() => onRemove(exIndex)}
          disabled={!canRemove}
          className="text-red-400 hover:text-red-600 text-sm disabled:opacity-0"
        >
          Remove
        </button>
      </div>
      <div className="pl-1 space-y-1">
        <div className="flex gap-2 pl-12 text-xs text-gray-400 pb-0.5">
          <span className="w-20">kg</span>
          <span className="w-20">reps</span>
          <span className="w-20">RPE</span>
        </div>
        {exercise.sets.map((set, i) => (
          <SetRow
            key={i}
            set={set}
            index={i}
            onChange={updateSet}
            onRemove={removeSet}
            canRemove={exercise.sets.length > 1}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={addSet}
        className="text-sm text-blue-600 hover:text-blue-800 pl-12"
      >
        + Add Set
      </button>
    </div>
  )
}

function CardioRow({ cardio, index, onChange, onRemove }) {
  return (
    <div className="flex gap-2 items-center flex-wrap">
      <input
        type="text"
        placeholder="Activity (e.g. running)"
        value={cardio.activity_type}
        onChange={(e) => onChange(index, 'activity_type', e.target.value)}
        className="flex-1 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="number"
        placeholder="mins"
        value={cardio.duration_minutes}
        onChange={(e) => onChange(index, 'duration_minutes', e.target.value)}
        className="w-20 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <input
        type="number"
        step="0.01"
        placeholder="km"
        value={cardio.distance_km}
        onChange={(e) => onChange(index, 'distance_km', e.target.value)}
        className="w-20 rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="text-red-400 hover:text-red-600 text-lg leading-none"
      >
        ×
      </button>
    </div>
  )
}

export default function WorkoutForm() {
  const navigate = useNavigate()
  const [workout, setWorkout] = useState({
    workout_date: new Date().toISOString().split('T')[0],
    workout_type: 'resistance',
    title: '',
    duration_minutes: '',
    notes: '',
  })
  const [exercises, setExercises] = useState([
    { exercise_name: '', sets: [{ weight_kg: '', reps: '', rpe: '' }] }
  ])
  const [cardioSessions, setCardioSessions] = useState([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const addExercise = () =>
    setExercises([...exercises, { exercise_name: '', sets: [{ weight_kg: '', reps: '', rpe: '' }] }])

  const removeExercise = (i) => setExercises(exercises.filter((_, idx) => idx !== i))

  const updateExercise = (i, field, value) => {
    const updated = [...exercises]
    updated[i] = { ...updated[i], [field]: value }
    setExercises(updated)
  }

  const addCardio = () => setCardioSessions([...cardioSessions, { activity_type: '', duration_minutes: '', distance_km: '' }])
  const removeCardio = (i) => setCardioSessions(cardioSessions.filter((_, idx) => idx !== i))
  const updateCardio = (i, field, value) => {
    const updated = [...cardioSessions]
    updated[i][field] = value
    setCardioSessions(updated)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const parsedExercises = exercises
        .filter(ex => ex.exercise_name.trim())
        .map(ex => ({
          exercise_name: ex.exercise_name,
          sets: ex.sets.map(s => ({
            weight_kg: s.weight_kg ? parseFloat(s.weight_kg) : null,
            reps: s.reps ? parseInt(s.reps) : null,
            rpe: s.rpe ? parseFloat(s.rpe) : null,
          })),
        }))

      const parsedCardio = cardioSessions
        .filter(c => c.activity_type)
        .map(c => ({
          activity_type: c.activity_type,
          duration_minutes: c.duration_minutes ? parseInt(c.duration_minutes) : null,
          distance_km: c.distance_km ? parseFloat(c.distance_km) : null,
        }))

      await createWorkout({
        ...workout,
        duration_minutes: workout.duration_minutes ? parseInt(workout.duration_minutes) : null,
        exercises: parsedExercises,
        cardio_sessions: parsedCardio,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">{error}</div>}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input
            type="date"
            value={workout.workout_date}
            onChange={(e) => setWorkout({ ...workout, workout_date: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select
            value={workout.workout_type}
            onChange={(e) => setWorkout({ ...workout, workout_type: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="resistance">Resistance</option>
            <option value="cardio">Cardio</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Workout Name</label>
          <input
            type="text"
            placeholder="e.g., Push Day, Morning Run"
            value={workout.title}
            onChange={(e) => setWorkout({ ...workout, title: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
          <input
            type="number"
            placeholder="60"
            value={workout.duration_minutes}
            onChange={(e) => setWorkout({ ...workout, duration_minutes: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {(workout.workout_type === 'resistance' || workout.workout_type === 'mixed') && (
        <div className="space-y-3">
          <h3 className="font-medium text-gray-700">Exercises</h3>
          {exercises.map((ex, i) => (
            <ExerciseGroup
              key={i}
              exercise={ex}
              exIndex={i}
              onChange={updateExercise}
              onRemove={removeExercise}
              canRemove={exercises.length > 1}
            />
          ))}
          <button type="button" onClick={addExercise} className="text-sm text-blue-600 hover:text-blue-800">
            + Add Exercise
          </button>
        </div>
      )}

      {(workout.workout_type === 'cardio' || workout.workout_type === 'mixed') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-700">Cardio</h3>
            <span className="text-xs text-gray-400">activity | mins | km</span>
          </div>
          {cardioSessions.map((c, i) => (
            <CardioRow key={i} cardio={c} index={i} onChange={updateCardio} onRemove={removeCardio} />
          ))}
          <button type="button" onClick={addCardio} className="text-sm text-blue-600 hover:text-blue-800">
            + Add Cardio
          </button>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          value={workout.notes}
          onChange={(e) => setWorkout({ ...workout, notes: e.target.value })}
          placeholder="How did it go?"
          rows={2}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
      >
        {submitting ? 'Saving...' : 'Save Workout'}
      </button>
    </form>
  )
}
