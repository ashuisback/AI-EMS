import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts'
import { fetchDecisions, getMode } from '../services/api'
import websocketService from '../services/websocket'

const DecisionView = () => {
  const [decisions, setDecisions] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedHour, setSelectedHour] = useState(0)
  const [currentMode, setCurrentMode] = useState('AUTO')

  useEffect(() => {
    loadDecisions()
    loadMode()

    // Subscribe to WebSocket updates
    const unsubscribe = websocketService.subscribe((data) => {
      if (data.type === 'update') {
        if (data.decisions) {
          setDecisions(data.decisions)
        }
        if (data.mode) {
          setCurrentMode(data.mode)
        }
      }
    })

    // Polling fallback every 30 seconds
    const interval = setInterval(() => {
      loadDecisions()
      loadMode()
    }, 30000)

    return () => {
      unsubscribe()
      clearInterval(interval)
    }
  }, [])

  const loadDecisions = async () => {
    try {
      const data = await fetchDecisions()
      setDecisions(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching decisions:', error)
      setLoading(false)
    }
  }

  const loadMode = async () => {
    try {
      const data = await getMode()
      setCurrentMode(data.mode)
    } catch (error) {
      console.error('Error fetching mode:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading AI decisions...</div>
      </div>
    )
  }

  if (!decisions || !decisions.decisions) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error loading decisions</div>
      </div>
    )
  }

  // Prepare chart data from structured dispatch
  const chartData = decisions.decisions.map((d, index) => {
    // Ensure all fields exist with defaults
    const li_ion = d.li_ion_battery?.power_kw || 0
    const flow = d.flow_battery?.power_kw || 0
    const electrolyzer = d.electrolyzer?.power_kw || 0
    const fuel_cell = d.fuel_cell?.power_kw || 0
    const grid = d.grid?.power_kw || 0
    
    const totalPower = li_ion + flow + electrolyzer + fuel_cell + grid
    
    // Determine primary action for color
    let primaryAction = 'IDLE'
    if (d.li_ion_battery?.action === 'CHARGE' || d.flow_battery?.action === 'CHARGE') {
      primaryAction = 'CHARGE'
    } else if (d.li_ion_battery?.action === 'DISCHARGE' || d.flow_battery?.action === 'DISCHARGE') {
      primaryAction = 'DISCHARGE'
    } else if (d.electrolyzer?.action === 'ON') {
      primaryAction = 'CHARGE'  // Electrolyzer is like charging (storing energy)
    } else if (d.fuel_cell?.action === 'ON') {
      primaryAction = 'DISCHARGE'  // Fuel cell is like discharging (releasing energy)
    } else if (d.grid?.action === 'EXPORT') {
      primaryAction = 'EXPORT'
    } else if (d.grid?.action === 'IMPORT') {
      primaryAction = 'IMPORT'
    }
    
    return {
      hour: `H${index}`,
      power: totalPower,
      action: primaryAction,
      li_ion: li_ion,
      flow_battery: flow,
      electrolyzer: electrolyzer,
      fuel_cell: fuel_cell,
      grid: grid,
    }
  })

  const actionColors = {
    CHARGE: '#3b82f6',
    DISCHARGE: '#ef4444',
    EXPORT: '#22c55e',
    IMPORT: '#f59e0b',
    IDLE: '#94a3b8',
  }

  const selectedDecision = decisions.decisions[selectedHour]

  const getActionColor = (action) => {
    if (action === 'CHARGE') return '#3b82f6'
    if (action === 'DISCHARGE') return '#ef4444'
    if (action === 'EXPORT') return '#22c55e'
    if (action === 'IMPORT') return '#f59e0b'
    return '#94a3b8'
  }

  const getActionLabel = (action) => {
    if (action === 'CHARGE') return 'Charge'
    if (action === 'DISCHARGE') return 'Discharge'
    if (action === 'EXPORT') return 'Export'
    if (action === 'IMPORT') return 'Import'
    return 'Idle'
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">AI Decision Engine</h1>
          <p className="mt-2 text-sm text-gray-600">
            {currentMode === 'MANUAL' 
              ? 'Automatic battery selection based on manual inputs' 
              : 'Intelligent battery selection with explanations'}
          </p>
        </div>
        {currentMode === 'MANUAL' && (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
            ✋ Manual Mode
          </span>
        )}
      </div>

      {/* Current Hour Decision - Structured Display */}
      {selectedDecision && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Hour {selectedHour} - Dispatch Decision</h3>
          
          {/* Battery Dispatch */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-4">
            {/* Li-ion Battery */}
            <div className={`border-2 rounded-lg p-4 ${
              selectedDecision.li_ion_battery?.action === 'CHARGE' ? 'border-blue-500 bg-blue-50' :
              selectedDecision.li_ion_battery?.action === 'DISCHARGE' ? 'border-red-500 bg-red-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Li-ion Battery</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  selectedDecision.li_ion_battery?.action === 'CHARGE' ? 'bg-blue-100 text-blue-800' :
                  selectedDecision.li_ion_battery?.action === 'DISCHARGE' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {getActionLabel(selectedDecision.li_ion_battery?.action || 'IDLE')}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {selectedDecision.li_ion_battery?.power_kw || 0} kW
              </p>
              <p className="text-xs text-gray-600 mt-1">SOC: {(selectedDecision.li_ion_soc * 100).toFixed(1)}%</p>
            </div>

            {/* Flow Battery */}
            <div className={`border-2 rounded-lg p-4 ${
              selectedDecision.flow_battery?.action === 'CHARGE' ? 'border-purple-500 bg-purple-50' :
              selectedDecision.flow_battery?.action === 'DISCHARGE' ? 'border-red-500 bg-red-50' :
              'border-gray-300 bg-gray-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Flow Battery</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  selectedDecision.flow_battery?.action === 'CHARGE' ? 'bg-purple-100 text-purple-800' :
                  selectedDecision.flow_battery?.action === 'DISCHARGE' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {getActionLabel(selectedDecision.flow_battery?.action || 'IDLE')}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {selectedDecision.flow_battery?.power_kw || 0} kW
              </p>
              <p className="text-xs text-gray-600 mt-1">SOC: {(selectedDecision.flow_battery_soc * 100).toFixed(1)}%</p>
            </div>
          </div>

          {/* Hydrogen System - Always Visible */}
          <div className="mb-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Long-Duration Energy Storage (Hydrogen)</h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Electrolyzer - Always Visible */}
              <div className={`border-2 rounded-lg p-4 ${
                (selectedDecision.electrolyzer?.action || 'OFF') === 'ON' ? 'border-green-500 bg-green-50' : 'border-gray-300 bg-gray-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">⚗️ Electrolyzer</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    (selectedDecision.electrolyzer?.action || 'OFF') === 'ON' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(selectedDecision.electrolyzer?.action || 'OFF') === 'ON' ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {selectedDecision.electrolyzer?.power_kw || 0} kW
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {(selectedDecision.electrolyzer?.action || 'OFF') === 'ON' 
                    ? 'Hydrogen Production - Converting electricity to hydrogen'
                    : 'Hydrogen Production - Long-duration energy storage'}
                </p>
              </div>

              {/* Fuel Cell - Always Visible */}
              <div className={`border-2 rounded-lg p-4 ${
                (selectedDecision.fuel_cell?.action || 'OFF') === 'ON' ? 'border-orange-500 bg-orange-50' : 'border-gray-300 bg-gray-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900">⚡ Fuel Cell</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    (selectedDecision.fuel_cell?.action || 'OFF') === 'ON' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {(selectedDecision.fuel_cell?.action || 'OFF') === 'ON' ? 'ON' : 'OFF'}
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {selectedDecision.fuel_cell?.power_kw || 0} kW
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {(selectedDecision.fuel_cell?.action || 'OFF') === 'ON' 
                    ? 'Hydrogen Power Generation - Consuming hydrogen to generate electricity'
                    : 'Hydrogen Power Generation - Long-duration energy supply'}
                </p>
                <p className="text-xs text-gray-500 mt-1">H₂ Storage: {(selectedDecision.hydrogen_storage_kg || 0).toFixed(1)} kg</p>
              </div>
            </div>
          </div>

          {/* Grid */}
          {selectedDecision.grid?.action !== 'IDLE' && (
            <div className={`border-2 rounded-lg p-4 mb-4 ${
              selectedDecision.grid?.action === 'EXPORT' ? 'border-green-500 bg-green-50' :
              'border-orange-500 bg-orange-50'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-semibold text-gray-900">Grid</h4>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  selectedDecision.grid?.action === 'EXPORT' ? 'bg-green-100 text-green-800' :
                  'bg-orange-100 text-orange-800'
                }`}>
                  {getActionLabel(selectedDecision.grid?.action || 'IDLE')}
                </span>
              </div>
              <p className="text-2xl font-bold text-gray-900">
                {selectedDecision.grid?.power_kw || 0} kW
              </p>
            </div>
          )}

          {/* Explanation */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 mb-2">🤖 AI Decision Explanation</h4>
            <p className="text-sm text-blue-800">{selectedDecision.reason || 'No explanation available'}</p>
          </div>
        </div>
      )}

      {/* Decision Overview Chart */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">24-Hour Decision Overview</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="bg-white p-3 border rounded shadow-lg">
                      <p className="font-semibold">{`Hour ${data.hour}`}</p>
                      {data.li_ion > 0 && <p className="text-sm">Li-ion: {data.li_ion} kW</p>}
                      {data.flow_battery > 0 && <p className="text-sm">Flow: {data.flow_battery} kW</p>}
                      {data.electrolyzer > 0 && <p className="text-sm">⚗️ Electrolyzer: {data.electrolyzer} kW</p>}
                      {data.fuel_cell > 0 && <p className="text-sm">⚡ Fuel Cell: {data.fuel_cell} kW</p>}
                      {data.grid !== 0 && <p className="text-sm">Grid: {data.grid} kW</p>}
                      <p className="text-sm font-semibold mt-1">Total: {data.power} kW</p>
                    </div>
                  )
                }
                return null
              }}
            />
            <Legend />
            <Bar dataKey="power" onClick={(data) => setSelectedHour(parseInt(data.hour.replace('H', '')))} style={{ cursor: 'pointer' }}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={actionColors[entry.action] || '#94a3b8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Decision Timeline */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Decision Timeline</h3>
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {decisions.decisions.map((decision, index) => (
            <div
              key={index}
              className={`p-3 rounded cursor-pointer transition-colors ${
                selectedHour === index ? 'bg-blue-50 border-2 border-blue-500' : 'bg-gray-50 hover:bg-gray-100'
              }`}
              onClick={() => setSelectedHour(index)}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">Hour {index}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    {decision.li_ion_battery?.action !== 'IDLE' && (
                      <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-800">
                        Li-ion: {decision.li_ion_battery.power_kw} kW ({getActionLabel(decision.li_ion_battery.action)})
                      </span>
                    )}
                    {decision.flow_battery?.action !== 'IDLE' && (
                      <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-800">
                        Flow: {decision.flow_battery.power_kw} kW ({getActionLabel(decision.flow_battery.action)})
                      </span>
                    )}
                    {decision.electrolyzer?.action === 'ON' && (
                      <span className="text-xs px-2 py-1 rounded bg-green-100 text-green-800">
                        ⚗️ Electrolyzer: {decision.electrolyzer.power_kw} kW
                      </span>
                    )}
                    {decision.fuel_cell?.action === 'ON' && (
                      <span className="text-xs px-2 py-1 rounded bg-orange-100 text-orange-800">
                        ⚡ Fuel Cell: {decision.fuel_cell.power_kw} kW
                      </span>
                    )}
                    {decision.grid?.action !== 'IDLE' && (
                      <span className={`text-xs px-2 py-1 rounded ${
                        decision.grid.action === 'EXPORT' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                      }`}>
                        Grid: {decision.grid.power_kw} kW ({getActionLabel(decision.grid.action)})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DecisionView
