import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Navbar() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path
    ? 'text-blue-600 font-semibold'
    : 'text-gray-600 hover:text-gray-900'

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard" className="text-xl font-bold text-blue-600">
          FitnessAI
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
          <Link to="/chat" className={isActive('/chat')}>AI Coach</Link>
          <div className="relative group">
            <button className="text-gray-600 hover:text-gray-900">Log +</button>
            <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-md shadow-lg hidden group-hover:block z-10">
              <Link to="/log/nutrition" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Nutrition</Link>
              <Link to="/log/workout" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Workout</Link>
              <Link to="/log/sleep" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Sleep</Link>
              <Link to="/log/metrics" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50">Daily Check-in</Link>
            </div>
          </div>
          <Link to="/onboarding" className={isActive('/onboarding')}>Profile</Link>
          <button onClick={handleLogout} className="text-red-500 hover:text-red-700">Logout</button>
        </div>
      </div>
    </nav>
  )
}
