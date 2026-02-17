import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getMe, updateProfile, updateGoals } from '../api/client'

export default function Onboarding() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState({
    age: '',
    height_cm: '',
    sex: '',
    weight_kg: '',
    body_fat_percentage: '',
    muscle_mass_kg: '',
    experience_level: '',
    activity_frequency: '',
  })
  const [goals, setGoals] = useState({ target: '', timeline: '', details: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getMe().then((user) => {
      setProfile({
        age: user.age || '',
        height_cm: user.height_cm || '',
        sex: user.sex || '',
        weight_kg: user.weight_kg || '',
        body_fat_percentage: user.body_fat_percentage || '',
        muscle_mass_kg: user.muscle_mass_kg || '',
        experience_level: user.experience_level || '',
        activity_frequency: user.activity_frequency || '',
      })
      if (user.goals) {
        setGoals({
          target: user.goals.target || '',
          timeline: user.goals.timeline || '',
          details: user.goals.details || '',
        })
      }
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await updateProfile({
        age: profile.age ? parseInt(profile.age) : null,
        height_cm: profile.height_cm ? parseFloat(profile.height_cm) : null,
        sex: profile.sex || null,
        weight_kg: profile.weight_kg ? parseFloat(profile.weight_kg) : null,
        body_fat_percentage: profile.body_fat_percentage ? parseFloat(profile.body_fat_percentage) : null,
        muscle_mass_kg: profile.muscle_mass_kg ? parseFloat(profile.muscle_mass_kg) : null,
        experience_level: profile.experience_level || null,
        activity_frequency: profile.activity_frequency || null,
      })
      await updateGoals({ target: goals.target, timeline: goals.timeline, details: goals.details })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="text-center text-gray-400 py-16">Loading...</div>

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Your Profile</h1>
      <p className="text-gray-500 text-sm mb-6">Help your AI coach understand you better</p>

      {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm mb-4">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Body Stats</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
              <input type="number" value={profile.age} onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sex</label>
              <select value={profile.sex} onChange={(e) => setProfile({ ...profile, sex: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">Select...</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Height (cm)</label>
              <input type="number" step="0.1" value={profile.height_cm} onChange={(e) => setProfile({ ...profile, height_cm: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
              <input type="number" step="0.1" value={profile.weight_kg} onChange={(e) => setProfile({ ...profile, weight_kg: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Body Fat %</label>
              <input type="number" step="0.1" value={profile.body_fat_percentage} onChange={(e) => setProfile({ ...profile, body_fat_percentage: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Muscle Mass (kg)</label>
              <input type="number" step="0.1" value={profile.muscle_mass_kg} onChange={(e) => setProfile({ ...profile, muscle_mass_kg: e.target.value })}
                className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Fitness Background</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
            <select value={profile.experience_level} onChange={(e) => setProfile({ ...profile, experience_level: e.target.value })}
              className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select...</option>
              <option value="beginner">Beginner (0-1 years)</option>
              <option value="intermediate">Intermediate (1-3 years)</option>
              <option value="advanced">Advanced (3+ years)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">How often do you train?</label>
            <input type="text" placeholder="e.g., 4 times per week" value={profile.activity_frequency}
              onChange={(e) => setProfile({ ...profile, activity_frequency: e.target.value })}
              className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-800">Your Goals</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Primary Goal</label>
            <input type="text" placeholder="e.g., Lose 5kg of fat, Build muscle mass" value={goals.target}
              onChange={(e) => setGoals({ ...goals, target: e.target.value })}
              className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Timeline</label>
            <input type="text" placeholder="e.g., 3 months, by summer" value={goals.timeline}
              onChange={(e) => setGoals({ ...goals, timeline: e.target.value })}
              className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">More Details</label>
            <textarea placeholder="Any other context about your goals..." value={goals.details}
              onChange={(e) => setGoals({ ...goals, details: e.target.value })}
              rows={3}
              className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>

        <button type="submit" disabled={submitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium">
          {submitting ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  )
}
