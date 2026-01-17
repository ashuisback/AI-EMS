import React, { useState, useEffect } from 'react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { fetchForecast, getMode } from '../services/api'
import websocketService from '../services/websocket'

const ForecastView = () => {
  const [forecast, setForecast] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentMode, setCurrentMode] = useState('AUTO')

  useEffect(() => {
    loadForecast()
    loadMode()

    // Subscribe to WebSocket updates
    const unsubscribe = websocketService.subscribe((data) => {
      if (data.type === 'update') {
        if (data.forecast) {
          setForecast(data.forecast)
        }
        if (data.mode) {
          setCurrentMode(data.mode)
        }
      }
    })

    // Polling fallback every 30 seconds
    const interval = setInterval(() => {
      loadForecast()
      loadMode()
    }, 30000)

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

  const loadForecast = async () => {
    try {
      const data = await fetchForecast()
      setForecast(data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching forecast:', error)
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Loading forecast...</div>
      </div>
    )
  }

  if (!forecast) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error loading forecast</div>
      </div>
    )
  }

  // Prepare chart data
  const chartData = forecast.forecast_hours.map((hour, index) => ({
    hour: `H${hour}`,
    solar: forecast.solar[index],
    wind: forecast.wind[index],
    load: forecast.load[index],
  }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">24-Hour Forecast</h1>
          <p className="mt-2 text-sm text-gray-600">
            {currentMode === 'MANUAL' ? 'Manual scenario values' : 'AI predictions for solar, wind, and load demand'}
          </p>
        </div>
        {currentMode === 'MANUAL' && (
          <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full">
            ✋ Manual Mode
          </span>
        )}
      </div>

      {/* Combined Forecast Chart */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Forecast Overview</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis label={{ value: 'Power (kW)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="solar" stroke="#fbbf24" strokeWidth={2} name="Solar (kW)" />
            <Line type="monotone" dataKey="wind" stroke="#60a5fa" strokeWidth={2} name="Wind (kW)" />
            <Line type="monotone" dataKey="load" stroke="#ef4444" strokeWidth={2} name="Load (kW)" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Individual Forecast Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Solar Forecast */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <span className="text-2xl mr-2">☀️</span> Solar Forecast
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="solar" stroke="#fbbf24" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 text-sm text-gray-600">
            <p>Peak: {Math.max(...forecast.solar).toFixed(1)} kW</p>
            <p>Average: {(forecast.solar.reduce((a, b) => a + b, 0) / forecast.solar.length).toFixed(1)} kW</p>
          </div>
        </div>

        {/* Wind Forecast */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <span className="text-2xl mr-2">💨</span> Wind Forecast
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="wind" stroke="#60a5fa" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 text-sm text-gray-600">
            <p>Peak: {Math.max(...forecast.wind).toFixed(1)} kW</p>
            <p>Average: {(forecast.wind.reduce((a, b) => a + b, 0) / forecast.wind.length).toFixed(1)} kW</p>
          </div>
        </div>

        {/* Load Forecast */}
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <span className="text-2xl mr-2">⚡</span> Load Forecast
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="load" stroke="#ef4444" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
          <div className="mt-4 text-sm text-gray-600">
            <p>Peak: {Math.max(...forecast.load).toFixed(1)} kW</p>
            <p>Average: {(forecast.load.reduce((a, b) => a + b, 0) / forecast.load.length).toFixed(1)} kW</p>
          </div>
        </div>
      </div>

      {/* Forecast Summary */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Forecast Summary</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-600">Total Solar Generation (24h)</p>
            <p className="text-2xl font-semibold text-gray-900">
              {forecast.solar.reduce((a, b) => a + b, 0).toFixed(1)} kWh
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Wind Generation (24h)</p>
            <p className="text-2xl font-semibold text-gray-900">
              {forecast.wind.reduce((a, b) => a + b, 0).toFixed(1)} kWh
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Total Load Demand (24h)</p>
            <p className="text-2xl font-semibold text-gray-900">
              {forecast.load.reduce((a, b) => a + b, 0).toFixed(1)} kWh
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForecastView
