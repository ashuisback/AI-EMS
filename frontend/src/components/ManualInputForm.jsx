import React, { useState, useEffect, useRef } from 'react'
import { setManualInput, getMode } from '../services/api'

const ManualInputForm = ({ currentMode, currentState, onUpdate }) => {
  const [formData, setFormData] = useState({
    solar_kw: 0,
    wind_kw: 0,
    load_kw: 0,
    battery_soc: 0.5,
    flow_battery_soc: 0.5,
    hydrogen_storage_kg: 50,
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const lastModeRef = useRef(null)

  useEffect(() => {
    // Only initialize form when switching TO manual mode (not on every state update)
    // This prevents the form from resetting while user is typing
    if (currentMode === 'MANUAL' && lastModeRef.current !== 'MANUAL') {
      // Try to get stored manual inputs from backend first
      getMode()
        .then((modeData) => {
          if (modeData.manual_inputs) {
            // Use stored manual inputs if available
            setFormData({
              solar_kw: modeData.manual_inputs.solar_kw || 0,
              wind_kw: modeData.manual_inputs.wind_kw || 0,
              load_kw: modeData.manual_inputs.load_kw || 0,
              battery_soc: modeData.manual_inputs.battery_soc || 0.5,
              flow_battery_soc: modeData.manual_inputs.flow_battery_soc || 0.5,
              hydrogen_storage_kg: modeData.manual_inputs.hydrogen_storage_kg || 50,
            })
          } else if (currentState) {
            // Fallback to current state if no manual inputs stored
            setFormData({
              solar_kw: currentState.current_solar_kw || 0,
              wind_kw: currentState.current_wind_kw || 0,
              load_kw: currentState.current_load_kw || 0,
              battery_soc: currentState.battery_soc || 0.5,
              flow_battery_soc: currentState.flow_battery_soc || 0.5,
              hydrogen_storage_kg: currentState.hydrogen_storage_kg || 50,
            })
          }
        })
        .catch((error) => {
          console.error('Error loading manual inputs:', error)
          // Fallback to current state on error
          if (currentState) {
            setFormData({
              solar_kw: currentState.current_solar_kw || 0,
              wind_kw: currentState.current_wind_kw || 0,
              load_kw: currentState.current_load_kw || 0,
              battery_soc: currentState.battery_soc || 0.5,
              flow_battery_soc: currentState.flow_battery_soc || 0.5,
              hydrogen_storage_kg: currentState.hydrogen_storage_kg || 50,
            })
          }
        })
    }
    
    // Track mode changes
    lastModeRef.current = currentMode
  }, [currentMode]) // Only depend on currentMode, not currentState - this prevents form reset on state updates

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: parseFloat(value) || 0,
    }))
    setMessage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // Validate inputs
      if (formData.battery_soc < 0 || formData.battery_soc > 1) {
        setMessage('Battery SOC must be between 0 and 1 (0-100%)')
        setLoading(false)
        return
      }
      if (formData.flow_battery_soc < 0 || formData.flow_battery_soc > 1) {
        setMessage('Flow Battery SOC must be between 0 and 1 (0-100%)')
        setLoading(false)
        return
      }
      if (formData.solar_kw < 0 || formData.wind_kw < 0 || formData.load_kw < 0) {
        setMessage('Power values must be >= 0')
        setLoading(false)
        return
      }

      await setManualInput(formData)
      setMessage('✓ Manual inputs updated successfully!')
      if (onUpdate) {
        onUpdate()
      }
    } catch (error) {
      setMessage(error.response?.data?.detail || 'Error updating manual inputs')
    } finally {
      setLoading(false)
    }
  }

  if (currentMode !== 'MANUAL') {
    return null
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
      <h3 className="text-lg font-medium text-yellow-900 mb-4 flex items-center">
        <span className="text-xl mr-2">✋</span> Manual Scenario Mode
      </h3>
      <p className="text-sm text-yellow-800 mb-4">
        Enter system conditions (generation, load, battery states). The AI decision engine will automatically choose which battery to charge or discharge based on your inputs.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Power Inputs */}
          <div>
            <label htmlFor="solar_kw" className="block text-sm font-medium text-gray-700 mb-1">
              Solar Generation (kW)
            </label>
            <input
              type="number"
              id="solar_kw"
              name="solar_kw"
              value={formData.solar_kw}
              onChange={handleChange}
              min="0"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label htmlFor="wind_kw" className="block text-sm font-medium text-gray-700 mb-1">
              Wind Generation (kW)
            </label>
            <input
              type="number"
              id="wind_kw"
              name="wind_kw"
              value={formData.wind_kw}
              onChange={handleChange}
              min="0"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>

          <div>
            <label htmlFor="load_kw" className="block text-sm font-medium text-gray-700 mb-1">
              Load Demand (kW)
            </label>
            <input
              type="number"
              id="load_kw"
              name="load_kw"
              value={formData.load_kw}
              onChange={handleChange}
              min="0"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Storage State */}
          <div>
            <label htmlFor="battery_soc" className="block text-sm font-medium text-gray-700 mb-1">
              Li-ion Battery SOC (0-1)
            </label>
            <input
              type="number"
              id="battery_soc"
              name="battery_soc"
              value={formData.battery_soc}
              onChange={handleChange}
              min="0"
              max="1"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">{(formData.battery_soc * 100).toFixed(1)}%</p>
            <p className="text-xs text-gray-400 mt-1">AI will automatically decide which battery to use</p>
          </div>

          <div>
            <label htmlFor="flow_battery_soc" className="block text-sm font-medium text-gray-700 mb-1">
              Flow Battery SOC (0-1)
            </label>
            <input
              type="number"
              id="flow_battery_soc"
              name="flow_battery_soc"
              value={formData.flow_battery_soc}
              onChange={handleChange}
              min="0"
              max="1"
              step="0.01"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">{(formData.flow_battery_soc * 100).toFixed(1)}%</p>
          </div>

          <div>
            <label htmlFor="hydrogen_storage_kg" className="block text-sm font-medium text-gray-700 mb-1">
              Hydrogen Storage (kg)
            </label>
            <input
              type="number"
              id="hydrogen_storage_kg"
              name="hydrogen_storage_kg"
              value={formData.hydrogen_storage_kg}
              onChange={handleChange}
              min="0"
              max="100"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              required
            />
            <p className="text-xs text-gray-500 mt-1">{formData.hydrogen_storage_kg.toFixed(1)} kg / 100 kg</p>
            <p className="text-xs text-gray-400 mt-1">AI will automatically decide when to produce/consume hydrogen</p>
          </div>
        </div>

        {message && (
          <div
            className={`p-3 rounded-md text-sm ${
              message.startsWith('✓') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {message}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Updating...' : 'Update Manual Inputs'}
        </button>
      </form>
    </div>
  )
}

export default ManualInputForm
