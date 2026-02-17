import NutritionForm from '../components/forms/NutritionForm'

export default function LogNutrition() {
  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Log Nutrition</h1>
      <p className="text-gray-500 text-sm mb-6">Record what you ate</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <NutritionForm />
      </div>
    </div>
  )
}
