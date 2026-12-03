import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/layout/Navbar'
import HomePage from './pages/HomePage'
import SeatSelectionPage from './pages/SeatSelectionPage'
import LoginPage from './pages/LoginPage'
import CategoryEventsPage from './pages/CategoryEventsPage'
import MyBookingsPage from './pages/MyBookingsPage'
import AccountSettingsPage from './pages/AccountSettingsPage'
import PaymentPage from './pages/PaymentPage'

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-dark-900">
        <Routes>
          {/* Login sayfası navbar olmadan render edilir */}
          <Route path="/login" element={<LoginPage />} />

          {/* Navbar'lı sayfalar */}
          <Route path="*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/category/:categoryName" element={<CategoryEventsPage />} />
                <Route path="/events/:eventId/seats" element={<SeatSelectionPage />} />
                <Route path="/my-bookings" element={<MyBookingsPage />} />
                <Route path="/account-settings" element={<AccountSettingsPage />} />
                <Route path="/payment" element={<PaymentPage />} />
              </Routes>
            </>
          } />
        </Routes>
      </div>
    </AuthProvider>
  )
}
