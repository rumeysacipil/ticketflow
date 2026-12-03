import axios from 'axios'

/**
 * Axios instance — tüm istekler buradan gider.
 * baseURL boş bırakıldı çünkü vite.config.js'deki proxy
 * /api/* isteklerini otomatik ilgili backend servisine yönlendiriyor.
 */
const api = axios.create({
  headers: { 'Content-Type': 'application/json' }
})

// Her istekte JWT token varsa header'a ekle
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// 401 Unauthorized durumunda refresh token ile yeni token almayı dener
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    
    // Eğer hata 401 ise ve daha önce retry yapılmadıysa
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (!refreshToken) throw new Error("No refresh token")

        // Refresh endpoint'ine istek at
        // Not: Burada 'api' instance'ını kullanmıyoruz ki sonsuz döngüye girmesin
        const res = await axios.post('/api/auth/refresh', { refreshToken }, { 
          headers: { 'Content-Type': 'application/json' }
        })
        
        const newAccessToken = res.data.accessToken
        localStorage.setItem('token', newAccessToken)
        if (res.data.refreshToken) {
            localStorage.setItem('refreshToken', res.data.refreshToken)
        }

        // Yarım kalan isteğe yeni token'ı ekleyip tekrar gönder
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return api(originalRequest)
      } catch (refreshError) {
        // Refresh token da geçersizse çıkış yap
        localStorage.removeItem('token')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }
    return Promise.reject(error)
  }
)

// ---- Event (booking-service, port 8082) ----

export const getAllEvents = () => api.get('/api/events').then(res => res.data)

export const getEventsByCategory = (category) =>
  api.get(`/api/events/filter?category=${encodeURIComponent(category)}`).then(res => res.data)

export const getEventById = (eventId) =>
  api.get(`/api/events/${eventId}`).then(res => res.data)

export const getSeats = (eventId) =>
  api.get(`/api/events/${eventId}/seats`).then(res => res.data)

// ---- Booking (booking-service) ----

export const lockSeat = (eventId, seatCode, userId) =>
  api.post('/api/bookings/lock', { eventId, seatCode, userId }).then(res => res.data)

export const createBooking = (userId, eventId, seatCode) =>
  api.post('/api/bookings', { userId, eventId, seatCode }).then(res => res.data)

export const getUserBookings = (userId) =>
  api.get(`/api/bookings/user/${userId}`).then(res => res.data)

// ---- Payment (payment-service, port 8083) ----

export const processPayment = (bookingId, userId, amount, userEmail, eventName, eventDate, seatCode) =>
  api.post('/api/payments', { bookingId, userId, amount, userEmail, eventName, eventDate, seatCode }).then(res => res.data)

export const checkLock = (eventId, seatCode) =>
  api.get(`/api/bookings/lock/check?eventId=${eventId}&seatCode=${encodeURIComponent(seatCode)}`).then(res => res.data)

// ---- Auth (user-service, port 8081) ----

export const register = (email, password, fullName) =>
  api.post('/api/auth/register', { email, password, fullName }).then(res => res.data)

export const login = (email, password) =>
  api.post('/api/auth/login', { email, password }).then(res => res.data)

export const forgotPassword = (email) =>
  api.post('/api/auth/forgot-password', { email }).then(res => res.data)

export const resetPassword = (email, code, newPassword) =>
  api.post('/api/auth/reset-password', { email, code, newPassword }).then(res => res.data)

export const refreshAuthToken = (refreshToken) =>
  api.post('/api/auth/refresh', { refreshToken }).then(res => res.data)

export default api
