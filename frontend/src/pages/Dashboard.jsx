import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts'
import { fetchState, getMode, setMode, fetchSetpoints } from '../services/api'
import websocketService from '../services/websocket'
import ManualInputForm from '../components/ManualInputForm'

const Dashboard = () => {
  const [state, setState] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [currentMode, setCurrentMode] = useState('AUTO')
  const [modeLoading, setModeLoading] = useState(false)
  const [dispatch, setDispatch] = useState(null)

  useEffect(() => {
    // Initial fetch
    loadState()
    loadMode()

    // WebSocket connection
    websocketService.connect()
    const unsubscribe = websocketService.subscribe((data) => {
      if (data.type === 'update') {
        if (data.state) {
          setState(data.state)
        }
        if (data.mode) {
          setCurrentMode(data.mode)
        }
        if (data.setpoints?.dispatch) {
          setDispatch(data.setpoints.dispatch)
        }
      }
    })

    // Fallback polling every 10 seconds
    const interval = setInterval(() => {
      loadState()
      loadMode()
    }, 10000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const loadMode = async () => {
    try {
      const data = await getMode()
      setCurrentMode(data.mode)
    } catch (error) {
      console.error('Error fetching mode:', error)
    }
  }

  const handleModeToggle = async () => {
    const newMode = currentMode === 'AUTO' ? 'MANUAL' : 'AUTO'
    setModeLoading(true)
    try {
      await setMode(newMode)
      setCurrentMode(newMode)
      // Reload state after mode change
      await loadState()
    } catch (error) {
      console.error('Error setting mode:', error)
      alert('Error switching mode: ' + (error.response?.data?.detail || error.message))
    } finally {
      setModeLoading(false)
    }
  }

  const loadState = async () => {
    try {
      const [stateData, setpointsData] = await Promise.all([fetchState(), fetchSetpoints()])
      setState(stateData)
      if (setpointsData.dispatch) {
        setDispatch(setpointsData.dispatch)
      }
      setLoading(false)
      setError(null)
    } catch (err) {
      console.error('Error fetching state:', err)
      setError(err.message || 'Failed to load system state')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h3 className="text-lg font-medium text-red-900 mb-2">Error Loading Dashboard</h3>
          <p className="text-sm text-red-700 mb-4">{error}</p>
          <p className="text-xs text-red-600 mb-4">
            API URL: {import.meta.env.VITE_API_URL || 'Not set (using localhost)'}
          </p>
          <button
            onClick={() => {
              setError(null)
              setLoading(true)
              loadState()
            }}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!state) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error loading system state</div>
      </div>
    )
  }

  const chartData = [
    {
      name: 'Solar',
      value: state.current_solar_kw,
      color: '#fbbf24',
    },
    {
      name: 'Wind',
      value: state.current_wind_kw,
      color: '#60a5fa',
    },
    {
      name: 'Load',
      value: state.current_load_kw,
      color: '#ef4444',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">Real-time system monitoring</p>
        </div>
        <div className="flex items-center space-x-4">
          {currentMode === 'MANUAL' && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
              ✋ Manual Mode
            </span>
          )}
          <div className="flex items-center space-x-3">
            <span className={`text-sm font-medium ${currentMode === 'AUTO' ? 'text-green-600' : 'text-yellow-600'}`}>
              {currentMode === 'AUTO' ? '🤖 Auto' : '✋ Manual'}
            </span>
            <button
              onClick={handleModeToggle}
              disabled={modeLoading}
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 ${
                currentMode === 'AUTO' ? 'bg-green-600' : 'bg-yellow-500'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  currentMode === 'AUTO' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Manual Input Form - Only shown in Manual Mode */}
      {currentMode === 'MANUAL' && (
        <ManualInputForm currentMode={currentMode} currentState={state} onUpdate={loadState} />
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Solar Generation */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-3xl">☀️</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Solar Generation</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{state.current_solar_kw.toFixed(1)} kW</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Wind Generation */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-3xl">💨</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Wind Generation</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{state.current_wind_kw.toFixed(1)} kW</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Load Demand */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-3xl">⚡</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Load Demand</dt>
                  <dd className="text-2xl font-semibold text-gray-900">{state.current_load_kw.toFixed(1)} kW</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* Net Power */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="text-3xl">📊</div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Net Power</dt>
                  <dd className={`text-2xl font-semibold ${state.net_power_kw >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {state.net_power_kw >= 0 ? '+' : ''}{state.net_power_kw.toFixed(1)} kW
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Storage Status */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Battery SOC */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Li-ion Battery</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">State of Charge</span>
                <span className="font-semibold">{(state.battery_soc * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${state.battery_soc * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Flow Battery SOC */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Flow Battery</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">State of Charge</span>
                <span className="font-semibold">{(state.flow_battery_soc * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-purple-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${state.flow_battery_soc * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Hydrogen Storage */}
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Hydrogen Storage</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Storage Level</span>
                <span className="font-semibold">{state.hydrogen_storage_kg.toFixed(1)} kg</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-4">
                <div
                  className="bg-green-600 h-4 rounded-full transition-all duration-300"
                  style={{ width: `${(state.hydrogen_storage_kg / 100) * 100}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Generation vs Load Chart */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Current Generation vs Load</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Grid Status */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Grid Import</h3>
            <p className="text-3xl font-semibold text-red-600">{state.grid_import_kw.toFixed(1)} kW</p>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Grid Export</h3>
            <p className="text-3xl font-semibold text-green-600">{state.grid_export_kw.toFixed(1)} kW</p>
          </div>
        </div>
      </div>

      {/* AI Dispatch Status */}
      {dispatch && dispatch.electrolyzer && dispatch.fuel_cell && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">🤖 Current AI Dispatch Decision</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Li-ion Battery Status */}
            <div className={`border-2 rounded-lg p-4 ${
              dispatch.li_ion_battery?.action === 'CHARGE' ? 'border-blue-500 bg-blue-50' :
              dispatch.li_ion_battery?.action === 'DISCHARGE' ? 'border-red-500 bg-red-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Li-ion Battery</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  dispatch.li_ion_battery?.action === 'CHARGE' ? 'bg-blue-100 text-blue-800' :
                  dispatch.li_ion_battery?.action === 'DISCHARGE' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {dispatch.li_ion_battery?.action === 'CHARGE' ? 'Charging' :
                   dispatch.li_ion_battery?.action === 'DISCHARGE' ? 'Discharging' : 'Idle'}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {dispatch.li_ion_battery?.power_kw || 0} kW
              </p>
            </div>

            {/* Flow Battery Status */}
            <div className={`border-2 rounded-lg p-4 ${
              dispatch.flow_battery?.action === 'CHARGE' ? 'border-purple-500 bg-purple-50' :
              dispatch.flow_battery?.action === 'DISCHARGE' ? 'border-red-500 bg-red-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Flow Battery</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  dispatch.flow_battery?.action === 'CHARGE' ? 'bg-purple-100 text-purple-800' :
                  dispatch.flow_battery?.action === 'DISCHARGE' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {dispatch.flow_battery?.action === 'CHARGE' ? 'Charging' :
                   dispatch.flow_battery?.action === 'DISCHARGE' ? 'Discharging' : 'Idle'}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {dispatch.flow_battery?.power_kw || 0} kW
              </p>
            </div>

            {/* Electrolyzer Status - Always Visible */}
            <div className={`border-2 rounded-lg p-4 ${
              (dispatch.electrolyzer?.action || 'OFF') === 'ON' ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">⚗️ Electrolyzer</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  (dispatch.electrolyzer?.action || 'OFF') === 'ON' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {(dispatch.electrolyzer?.action || 'OFF') === 'ON' ? 'ON - Producing Hydrogen' : 'OFF'}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {dispatch.electrolyzer?.power_kw || 0} kW
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {(dispatch.electrolyzer?.action || 'OFF') === 'ON' 
                  ? 'Converting electricity to hydrogen (long-duration storage)'
                  : 'Hydrogen production - Long-duration energy storage'}
              </p>
            </div>

            {/* Fuel Cell Status - Always Visible */}
            <div className={`border-2 rounded-lg p-4 ${
              (dispatch.fuel_cell?.action || 'OFF') === 'ON' ? 'border-orange-500 bg-orange-50' : 'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">⚡ Fuel Cell</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  (dispatch.fuel_cell?.action || 'OFF') === 'ON' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {(dispatch.fuel_cell?.action || 'OFF') === 'ON' ? 'ON - Generating Power' : 'OFF'}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {dispatch.fuel_cell?.power_kw || 0} kW
              </p>
              <p className="text-xs text-gray-600 mt-1">
                {(dispatch.fuel_cell?.action || 'OFF') === 'ON' 
                  ? 'Consuming hydrogen to generate electricity'
                  : 'Hydrogen power generation - Long-duration energy supply'}
              </p>
            </div>
          </div>
          {dispatch.reason && (
            <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">AI Explanation:</span> {dispatch.reason}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Dashboard
