import WorkoutForm from '../components/forms/WorkoutForm'

export default function LogWorkout() {
  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Log Workout</h1>
      <p className="text-gray-500 text-sm mb-6">Record your training session</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <WorkoutForm />
      </div>
    </div>
  )
}
