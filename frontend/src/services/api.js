import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const fetchForecast = async () => {
  const response = await api.get('/forecast')
  return response.data
}

export const fetchDecisions = async () => {
  const response = await api.get('/decision')
  return response.data
}

export const fetchState = async () => {
  const response = await api.get('/state')
  return response.data
}

export const fetchSetpoints = async () => {
  const response = await api.get('/setpoints')
  return response.data
}

export const getMode = async () => {
  const response = await api.get('/mode')
  return response.data
}

export const setMode = async (mode) => {
  const response = await api.post('/mode', { mode })
  return response.data
}

export const setManualInput = async (inputs) => {
  const response = await api.post('/manual-input', inputs)
  return response.data
}

export default api
