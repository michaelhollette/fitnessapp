import MetricsForm from '../components/forms/MetricsForm'

export default function LogMetrics() {
  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Daily Check-in</h1>
      <p className="text-gray-500 text-sm mb-6">Log your daily metrics and how you feel</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <MetricsForm />
      </div>
    </div>
  )
}
