import React, { useState, useEffect } from 'react'
import { fetchSetpoints, fetchState } from '../services/api'
import websocketService from '../services/websocket'

const ControlPanel = () => {
  const [setpoints, setSetpoints] = useState(null)
  const [state, setState] = useState(null)
  const [autoMode, setAutoMode] = useState(true)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()

    // Subscribe to WebSocket updates
    const unsubscribe = websocketService.subscribe((data) => {
      if (data.type === 'update') {
        if (data.setpoints) setSetpoints(data.setpoints)
        if (data.state) setState(data.state)
      }
    })

    // Polling fallback
    const interval = setInterval(loadData, 10000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const loadData = async () => {
    try {
      const [setpointsData, stateData] = await Promise.all([fetchSetpoints(), fetchState()])
      setSetpoints(setpointsData)
      setState(stateData)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching data:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading control panel...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Control Panel</h1>
          <p className="mt-2 text-sm text-gray-600">System control and manual overrides</p>
        </div>
        <div className="flex items-center space-x-4">
          <span className={`text-sm font-medium ${autoMode ? 'text-green-600' : 'text-orange-600'}`}>
            {autoMode ? '🤖 Auto Mode' : '✋ Manual Mode'}
          </span>
          <button
            onClick={() => setAutoMode(!autoMode)}
            className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
              autoMode ? 'bg-green-600' : 'bg-gray-200'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                autoMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Current Setpoints */}
      {setpoints && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Current Control Setpoints</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Battery Charge</p>
              <p className="text-2xl font-semibold text-blue-600">{setpoints.battery_charge_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Battery Discharge</p>
              <p className="text-2xl font-semibold text-blue-500">{setpoints.battery_discharge_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Electrolyzer</p>
              <p className="text-2xl font-semibold text-green-600">{setpoints.electrolyzer_power_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Fuel Cell</p>
              <p className="text-2xl font-semibold text-green-500">{setpoints.fuel_cell_power_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Grid Import</p>
              <p className="text-2xl font-semibold text-red-600">{setpoints.grid_import_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Grid Export</p>
              <p className="text-2xl font-semibold text-green-600">{setpoints.grid_export_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Flow Battery Charge</p>
              <p className="text-2xl font-semibold text-purple-600">{setpoints.flow_battery_charge_kw} kW</p>
            </div>
            <div className="border rounded-lg p-4">
              <p className="text-sm text-gray-600">Flow Battery Discharge</p>
              <p className="text-2xl font-semibold text-purple-500">{setpoints.flow_battery_discharge_kw} kW</p>
            </div>
          </div>
        </div>
      )}

      {/* System Status */}
      {state && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">System Status</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <p className="text-sm text-gray-600">Battery SOC</p>
              <div className="mt-2">
                <div className="flex justify-between text-sm mb-1">
                  <span>0%</span>
                  <span className="font-semibold">{(state.battery_soc * 100).toFixed(1)}%</span>
                  <span>100%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-blue-600 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${state.battery_soc * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Flow Battery SOC</p>
              <div className="mt-2">
                <div className="flex justify-between text-sm mb-1">
                  <span>0%</span>
                  <span className="font-semibold">{(state.flow_battery_soc * 100).toFixed(1)}%</span>
                  <span>100%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4">
                  <div
                    className="bg-purple-600 h-4 rounded-full transition-all duration-300"
                    style={{ width: `${state.flow_battery_soc * 100}%` }}
                  ></div>
                </div>
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-600">Hydrogen Storage</p>
              <div className="mt-2">
                <div className="flex justify-between text-sm mb-1">
                  <span>0 kg</span>
                  <span className="font-semibold">{state.hydrogen_storage_kg.toFixed(1)} kg</span>
                  <span>100 kg</span>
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
      )}

      {/* Manual Override (Demo) */}
      {!autoMode && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-yellow-900 mb-4">Manual Override Mode</h3>
          <p className="text-sm text-yellow-800 mb-4">
            In manual mode, you can override AI decisions. This is a demo feature - actual control would require
            hardware integration.
          </p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Battery Control</span>
              <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
                Override
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Electrolyzer Control</span>
              <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">
                Override
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Grid Control</span>
              <button className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 text-sm">
                Override
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">About Control Panel</h3>
        <p className="text-sm text-blue-800">
          The control panel displays real-time setpoints generated by the AI decision engine. In auto mode, the system
          operates autonomously based on forecasts and optimization objectives. Manual mode allows operators to override
          decisions when needed.
        </p>
      </div>
    </div>
  )
}

export default ControlPanel
