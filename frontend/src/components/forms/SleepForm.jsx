import { useState } from 'react'
import { createSleepLog } from '../../api/client'
import { useNavigate } from 'react-router-dom'

export default function SleepForm() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    sleep_date: new Date().toISOString().split('T')[0],
    bedtime: '',
    wake_time: '',
    duration_hours: '',
    quality: '',
    notes: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await createSleepLog({
        ...formData,
        duration_hours: formData.duration_hours ? parseFloat(formData.duration_hours) : null,
        quality: formData.quality ? parseInt(formData.quality) : null,
        bedtime: formData.bedtime || null,
        wake_time: formData.wake_time || null,
      })
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="bg-red-50 text-red-600 px-4 py-2 rounded-lg text-sm">{error}</div>}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Sleep Date</label>
        <input
          type="date"
          value={formData.sleep_date}
          onChange={(e) => setFormData({ ...formData, sleep_date: e.target.value })}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Bedtime</label>
          <input
            type="time"
            value={formData.bedtime}
            onChange={(e) => setFormData({ ...formData, bedtime: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Wake Time</label>
          <input
            type="time"
            value={formData.wake_time}
            onChange={(e) => setFormData({ ...formData, wake_time: e.target.value })}
            className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Duration (hours)</label>
        <input
          type="number"
          step="0.25"
          placeholder="7.5"
          value={formData.duration_hours}
          onChange={(e) => setFormData({ ...formData, duration_hours: e.target.value })}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Sleep Quality (1-5)</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setFormData({ ...formData, quality: String(v) })}
              className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                formData.quality === String(v)
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <p className="text-xs text-gray-400 mt-1">1 = terrible, 5 = perfect</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Woke up in the night, vivid dreams, etc."
          rows={2}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
      >
        {submitting ? 'Saving...' : 'Log Sleep'}
      </button>
    </form>
  )
}
