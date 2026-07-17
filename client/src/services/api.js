import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
})

let _getToken = null
let _refreshToken = null

export const setTokenAccessors = (getToken, refresh) => {
  _getToken = getToken
  _refreshToken = refresh
}

api.interceptors.request.use((config) => {
  const token = _getToken?.()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config
    if (err.response?.status === 403 && !original._retry) {
      original._retry = true
      const newToken = await _refreshToken?.()
      if (newToken) {
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      }
    }
    return Promise.reject(err)
  }
)

export default api
