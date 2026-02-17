import { useState } from 'react'
import { createMetric } from '../../api/client'
import { useNavigate } from 'react-router-dom'

function RatingButtons({ label, field, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label} (1-5)</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(field, String(v))}
            className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
              value === String(v)
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
            }`}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function MetricsForm() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    metric_date: new Date().toISOString().split('T')[0],
    weight_kg: '',
    energy_level: '',
    stress_level: '',
    soreness_level: '',
    notes: '',
  })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await createMetric({
        ...formData,
        weight_kg: formData.weight_kg ? parseFloat(formData.weight_kg) : null,
        energy_level: formData.energy_level ? parseInt(formData.energy_level) : null,
        stress_level: formData.stress_level ? parseInt(formData.stress_level) : null,
        soreness_level: formData.soreness_level ? parseInt(formData.soreness_level) : null,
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
        <input
          type="date"
          value={formData.metric_date}
          onChange={(e) => setFormData({ ...formData, metric_date: e.target.value })}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Weight (kg)</label>
        <input
          type="number"
          step="0.1"
          placeholder="75.5"
          value={formData.weight_kg}
          onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <RatingButtons label="Energy Level" field="energy_level" value={formData.energy_level} onChange={updateField} />
      <RatingButtons label="Stress Level" field="stress_level" value={formData.stress_level} onChange={updateField} />
      <RatingButtons label="Soreness Level" field="soreness_level" value={formData.soreness_level} onChange={updateField} />

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="How are you feeling today?"
          rows={2}
          className="block w-full rounded-lg border-gray-300 border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium"
      >
        {submitting ? 'Saving...' : 'Save Check-in'}
      </button>
    </form>
  )
}
