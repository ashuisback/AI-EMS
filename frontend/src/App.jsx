import React from 'react'
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import ForecastView from './pages/ForecastView'
import DecisionView from './pages/DecisionView'
import ControlPanel from './pages/ControlPanel'

function App() {
  const navLinkClass = ({ isActive }) =>
    isActive
      ? 'border-primary-500 text-gray-900 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'
      : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium'

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* Navigation */}
        <nav className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex">
                <div className="flex-shrink-0 flex items-center">
                  <h1 className="text-2xl font-bold text-primary-600">⚡ AI-EMS</h1>
                </div>
                <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                  <NavLink to="/" className={navLinkClass}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/forecast" className={navLinkClass}>
                    Forecast
                  </NavLink>
                  <NavLink to="/decisions" className={navLinkClass}>
                    AI Decisions
                  </NavLink>
                  <NavLink to="/control" className={navLinkClass}>
                    Control Panel
                  </NavLink>
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/forecast" element={<ForecastView />} />
            <Route path="/decisions" element={<DecisionView />} />
            <Route path="/control" element={<ControlPanel />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

export default App
