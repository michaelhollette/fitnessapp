import { Link } from 'react-router-dom'
import RecentLogs from '../components/dashboard/RecentLogs'

const quickActions = [
  { label: 'Log Nutrition', path: '/log/nutrition', emoji: '🥗' },
  { label: 'Log Workout', path: '/log/workout', emoji: '💪' },
  { label: 'Log Sleep', path: '/log/sleep', emoji: '😴' },
  { label: 'Daily Check-in', path: '/log/metrics', emoji: '📊' },
]

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm">Track your fitness journey</p>
        </div>
        <Link
          to="/chat"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          Ask AI Coach
        </Link>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action) => (
          <Link
            key={action.path}
            to={action.path}
            className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:border-blue-400 hover:shadow-sm transition-all"
          >
            <div className="text-2xl mb-1">{action.emoji}</div>
            <div className="text-sm font-medium text-gray-700">{action.label}</div>
          </Link>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Recent Activity</h2>
        <RecentLogs />
      </div>
    </div>
  )
}
