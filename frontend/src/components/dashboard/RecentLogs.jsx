import { useState, useEffect } from 'react'
import { getNutritionLogs, getWorkouts, getSleepLogs, getMetrics } from '../../api/client'
import { Link } from 'react-router-dom'

function Section({ title, items, emptyMsg, logPath }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-gray-800">{title}</h3>
        <Link to={logPath} className="text-xs text-blue-600 hover:underline">+ Log</Link>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyMsg}</p>
      ) : (
        <ul className="space-y-1">
          {items.slice(0, 3).map((item) => (
            <li key={item.id} className="text-sm text-gray-600">{item.label}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function RecentLogs() {
  const [data, setData] = useState({ nutrition: [], workouts: [], sleep: [], metrics: [] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getNutritionLogs(7).catch(() => []),
      getWorkouts(7).catch(() => []),
      getSleepLogs(7).catch(() => []),
      getMetrics(7).catch(() => []),
    ]).then(([nutrition, workouts, sleep, metrics]) => {
      setData({
        nutrition: nutrition.map(n => ({
          id: n.id,
          label: `${new Date(n.logged_at).toLocaleDateString()} - ${n.meal_type || 'Meal'}: ${n.description.substring(0, 40)}${n.description.length > 40 ? '...' : ''}`,
        })),
        workouts: workouts.map(w => ({
          id: w.id,
          label: `${w.workout_date} - ${w.title || w.workout_type}`,
        })),
        sleep: sleep.map(s => ({
          id: s.id,
          label: `${s.sleep_date} - ${s.duration_hours || '?'}hrs (${s.quality ? `${s.quality}/5` : 'not rated'})`,
        })),
        metrics: metrics.map(m => ({
          id: m.id,
          label: `${m.metric_date} - Energy: ${m.energy_level || '?'}/5${m.weight_kg ? `, ${m.weight_kg}kg` : ''}`,
        })),
      })
      setLoading(false)
    })
  }, [])

  if (loading) return <div className="text-center text-gray-400 py-8">Loading...</div>

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Section title="Nutrition" items={data.nutrition} emptyMsg="No meals logged this week" logPath="/log/nutrition" />
      <Section title="Workouts" items={data.workouts} emptyMsg="No workouts logged this week" logPath="/log/workout" />
      <Section title="Sleep" items={data.sleep} emptyMsg="No sleep logged this week" logPath="/log/sleep" />
      <Section title="Daily Check-ins" items={data.metrics} emptyMsg="No check-ins this week" logPath="/log/metrics" />
    </div>
  )
}
