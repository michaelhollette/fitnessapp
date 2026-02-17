import SleepForm from '../components/forms/SleepForm'

export default function LogSleep() {
  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Log Sleep</h1>
      <p className="text-gray-500 text-sm mb-6">Track your rest and recovery</p>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <SleepForm />
      </div>
    </div>
  )
}
