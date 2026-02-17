const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function getHeaders(includeAuth = true) {
  const headers = { 'Content-Type': 'application/json' }
  if (includeAuth) {
    const token = localStorage.getItem('token')
    if (token) headers['Authorization'] = `Bearer ${token}`
  }
  return headers
}

async function request(method, path, body = null, auth = true) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: getHeaders(auth),
    body: body ? JSON.stringify(body) : null,
  })
  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || 'Request failed')
  }
  if (res.status === 204) return null
  return res.json()
}

// Auth
export const register = (email, password) =>
  request('POST', '/auth/register', { email, password }, false)

export const login = (email, password) =>
  request('POST', '/auth/login', { email, password }, false)

// Users
export const getMe = () => request('GET', '/users/me')
export const updateProfile = (data) => request('PUT', '/users/me', data)
export const updateGoals = (goals) => request('PUT', '/users/me/goals', { goals })

// Nutrition
export const createNutritionLog = (data) => request('POST', '/nutrition', data)
export const getNutritionLogs = (days = 14) => request('GET', `/nutrition?days=${days}`)
export const deleteNutritionLog = (id) => request('DELETE', `/nutrition/${id}`)

// Workouts
export const createWorkout = (data) => request('POST', '/workouts', data)
export const getWorkouts = (days = 14) => request('GET', `/workouts?days=${days}`)
export const deleteWorkout = (id) => request('DELETE', `/workouts/${id}`)

// Sleep
export const createSleepLog = (data) => request('POST', '/sleep', data)
export const getSleepLogs = (days = 14) => request('GET', `/sleep?days=${days}`)
export const deleteSleepLog = (id) => request('DELETE', `/sleep/${id}`)

// Metrics
export const createMetric = (data) => request('POST', '/metrics', data)
export const getMetrics = (days = 14) => request('GET', `/metrics?days=${days}`)

export { API_BASE_URL }
