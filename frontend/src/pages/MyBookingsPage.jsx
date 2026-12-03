import { useEffect, useState, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { getUserBookings, getAllEvents } from '../services/api'
import { useNavigate, useLocation } from 'react-router-dom'

const TABS = [
  { id: 'all',     label: 'Tümü',      icon: 'ti-list' },
  { id: 'pending', label: 'Beklemede', icon: 'ti-clock' },
  { id: 'paid',    label: 'Ödendi',    icon: 'ti-circle-check' },
  { id: 'past',    label: 'Geçmiş',    icon: 'ti-history' },
]

export default function MyBookingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [bookings, setBookings] = useState([])
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('all')
  const [refreshKey, setRefreshKey] = useState(0)

  const fetchData = useCallback(() => {
    if (!user) { navigate('/login'); return }
    setLoading(true)
    setError(null)
    const userId = user.email
    Promise.all([getUserBookings(userId), getAllEvents()])
      .then(([bookingsData, eventsData]) => {
        setBookings(Array.isArray(bookingsData) ? bookingsData : [])
        setEvents(Array.isArray(eventsData) ? eventsData : [])
      })
      .catch(() => setError('Biletleriniz yüklenemedi. Lütfen daha sonra tekrar deneyin.'))
      .finally(() => setLoading(false))
  }, [user, navigate])

  // Sayfa her ziyaretinde ve refreshKey değişince yeniden çek
  useEffect(() => {
    fetchData()
  }, [fetchData, location.key, refreshKey])

  const findEvent = (eventId) =>
    events.find(e => e.id === eventId) || {
      name: 'Bilinmeyen Etkinlik', venue: 'Belirtilmemiş Mekan',
      city: 'Belirtilmemiş Şehir', eventDate: ''
    }

  const parseEventDate = (dateVal) => {
    if (!dateVal) return null
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour = 0, minute = 0] = dateVal
      return new Date(year, month - 1, day, hour, minute)
    }
    return new Date(dateVal)
  }

  const isPaid      = (b) => ['CONFIRMED','SUCCESS','PAID'].includes(b.status)
  const isCancelled = (b) => {
    if (b.status === 'CANCELLED') return true
    
    // Eğer durum PENDING ise ama oluşturulma zamanı üzerinden 10 dakikadan fazla geçmişse iptal say
    if (b.status === 'PENDING' && b.createdAt) {
      const createdDate = Array.isArray(b.createdAt)
        ? new Date(b.createdAt[0], b.createdAt[1] - 1, b.createdAt[2], b.createdAt[3] || 0, b.createdAt[4] || 0)
        : new Date(b.createdAt)
      
      const diffMs = new Date() - createdDate
      const diffMins = diffMs / (1000 * 60)
      if (diffMins > 10) {
        return true // 10 dakikayı geçmiş, otomatik iptal (expired)
      }
    }
    return false
  }
  const isPending   = (b) => !isPaid(b) && !isCancelled(b)

  // Bilet sekme filtresi — CANCELLED olanlar sadece 'all' sekmesinde gözükür
  const filteredBookings = bookings.filter((b) => {
    const event = findEvent(b.eventId)
    const dateObj = parseEventDate(event.eventDate || event.date)
    const isInPast = dateObj ? dateObj < new Date() : false

    if (activeTab === 'pending') return isPending(b)
    if (activeTab === 'paid')    return isPaid(b) && !isInPast
    if (activeTab === 'past')    return isInPast
    return true // 'all' — CANCELLED dahil hepsini göster
  })

  // Her sekme için sayım
  const counts = {
    all:     bookings.filter(b => !isCancelled(b)).length, // CANCELLED sayıya dahil değil
    pending: bookings.filter(isPending).length,
    paid:    bookings.filter(b => {
               const ev = findEvent(b.eventId)
               const d  = parseEventDate(ev.eventDate || ev.date)
               return isPaid(b) && (!d || d >= new Date())
             }).length,
    past:    bookings.filter(b => {
               const ev = findEvent(b.eventId)
               const d  = parseEventDate(ev.eventDate || ev.date)
               return d && d < new Date()
             }).length,
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-8">

      {/* Başlık */}
      <div className="border-b border-dark-600 pb-5 flex items-start justify-between">
        <div>
          <h1 className="text-white text-2xl font-black tracking-tight">Biletlerim</h1>
          <p className="text-dark-300 text-sm mt-1">Tüm rezervasyonlarınızı ve biletlerinizi buradan takip edebilirsiniz.</p>
        </div>
        <button
          onClick={() => setRefreshKey(k => k + 1)}
          disabled={loading}
          className="flex items-center gap-2 bg-dark-700 hover:bg-dark-600 border border-dark-500 text-dark-200 hover:text-white text-xs font-semibold px-3 py-2 rounded-xl transition-all disabled:opacity-50"
          title="Yenile"
        >
          <i className={`ti ti-refresh text-base ${loading ? 'animate-spin' : ''}`} />
          Yenile
        </button>
      </div>

      {/* Sekmeler */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-brand text-white shadow-lg shadow-brand/20'
                : 'bg-dark-800/50 border border-dark-600 text-dark-200 hover:border-dark-400'
            }`}
          >
            <i className={`ti ${tab.icon}`} />
            {tab.label}
            {counts[tab.id] > 0 && (
              <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-dark-600 text-dark-200'
              }`}>
                {counts[tab.id]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Yükleniyor / Hata */}
      {loading && (
        <div className="flex items-center gap-3 text-dark-300 py-10 justify-center">
          <div className="animate-spin w-6 h-6 border-2 border-brand border-t-transparent rounded-full" />
          Biletleriniz yükleniyor...
        </div>
      )}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-4 text-red-300 text-sm flex items-center gap-3">
          <i className="ti ti-alert-circle text-lg" />
          {error}
        </div>
      )}

      {/* Bilet Yok Durumu */}
      {!loading && !error && filteredBookings.length === 0 && (
        <div className="bg-dark-800/40 border border-dark-600 rounded-2xl p-12 text-center space-y-4">
          <div className="w-16 h-16 bg-dark-700 border border-dark-500 rounded-2xl flex items-center justify-center mx-auto">
            <i className={`ti ${
              activeTab === 'pending' ? 'ti-clock' :
              activeTab === 'past'    ? 'ti-history' :
              activeTab === 'paid'    ? 'ti-circle-check' :
              'ti-ticket'
            } text-dark-300 text-3xl`} />
          </div>
          <div>
            <p className="text-white font-semibold">
              {activeTab === 'pending' ? 'Bekleyen biletiniz yok' :
               activeTab === 'past'    ? 'Geçmiş etkinliğiniz yok' :
               activeTab === 'paid'    ? 'Onaylı biletiniz yok' :
               'Henüz biletiniz bulunmuyor'}
            </p>
            <p className="text-dark-300 text-sm mt-1">
              {activeTab === 'all' ? 'Etkinlik biletleri satın aldığınızda burada görünecektir.' :
               'Bu kategoride henüz biletiniz bulunmuyor.'}
            </p>
          </div>
          {activeTab === 'all' && (
            <button
              onClick={() => navigate('/')}
              className="bg-brand hover:bg-brand/90 text-white text-sm font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-brand/10"
            >
              Etkinlikleri Keşfet
            </button>
          )}
        </div>
      )}

      {/* Bilet Listesi */}
      {!loading && !error && filteredBookings.length > 0 && (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const event   = findEvent(booking.eventId)
            const dateObj = parseEventDate(event.eventDate || event.date)
            const isInPast = dateObj ? dateObj < new Date() : false
            const paid    = isPaid(booking)

            const formattedDate = dateObj ? dateObj.toLocaleDateString('tr-TR', {
              day: '2-digit', month: 'long', year: 'numeric', weekday: 'long'
            }) : 'Belirtilmedi'

            const formattedTime = dateObj ? dateObj.toLocaleTimeString('tr-TR', {
              hour: '2-digit', minute: '2-digit'
            }) : ''

            const cancelled = isCancelled(booking)

            // Durum rozeti yapılandırması
            const badge = cancelled
              ? { label: 'İptal Edildi', cls: 'bg-red-500/10 text-red-400 border-red-500/20',          icon: 'ti-x' }
              : isInPast
              ? { label: 'Geçmiş',      cls: 'bg-dark-600/60 text-dark-300 border-dark-500',           icon: 'ti-history' }
              : paid
              ? { label: 'Ödendi',      cls: 'bg-green-500/10 text-green-400 border-green-500/20',     icon: 'ti-circle-check' }
              : { label: 'Beklemede',   cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20',     icon: 'ti-clock' }

            const isCardPending = !paid && !isInPast && !cancelled
            const handleCardClick = () => {
              if (isCardPending) {
                navigate('/payment', {
                  state: {
                    bookingId: booking.bookingId || booking.id,
                    eventId: booking.eventId,
                    seatCode: booking.seatCode,
                  }
                })
              }
            }

            return (
              <div
                key={booking.id || booking.bookingId}
                onClick={handleCardClick}
                className={`bg-dark-800/50 border rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 transition-all ${
                  cancelled
                    ? 'border-red-500/10 opacity-50 cursor-default'
                    : isInPast
                    ? 'border-dark-700 opacity-60 cursor-default'
                    : isCardPending
                    ? 'border-amber-500/30 hover:border-amber-400/60 cursor-pointer hover:bg-amber-500/5'
                    : 'border-dark-600 hover:border-dark-400 cursor-default'
                }`}
              >
                <div className="flex items-start gap-4">
                  {/* Bilet İkonu */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    isInPast    ? 'bg-dark-700/50 border-dark-600' :
                    isPending   ? 'bg-amber-500/10 border-amber-500/30' :
                                  'bg-brand/10 border-brand/20'
                  }`}>
                    <i className={`ti ti-ticket text-2xl ${
                      isInPast  ? 'text-dark-400' :
                      isPending ? 'text-amber-400' :
                                  'text-brand'
                    }`} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-white font-bold text-base md:text-lg leading-tight truncate">{event.name}</h3>
                    <p className="text-dark-200 text-sm mt-1 flex items-center gap-1">
                      <i className="ti ti-map-pin text-[11px]" />
                      {event.venue}, {event.city}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="bg-dark-700 border border-dark-600 px-2.5 py-1 rounded-lg text-white font-mono font-bold text-xs">
                        {booking.seatCode}
                      </span>
                      <span className="text-dark-500 text-xs">#REZ-{booking.bookingId || booking.id}</span>
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 border-dark-600/60 pt-4 md:pt-0 gap-3 flex-shrink-0">
                  <div className="text-left md:text-right">
                    <div className="text-white text-sm font-semibold">{formattedDate}</div>
                    {formattedTime && <div className="text-dark-300 text-xs mt-0.5">Saat {formattedTime}</div>}
                  </div>

                  {isCardPending ? (
                    <button
                      onClick={handleCardClick}
                      className="flex items-center gap-1.5 text-xs font-bold px-4 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-dark-900 transition-all shadow-lg shadow-amber-500/20"
                    >
                      <i className="ti ti-credit-card text-sm" />
                      Ödemeyi Tamamla
                    </button>
                  ) : (
                    <span className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${badge.cls}`}>
                      <i className={`ti ${badge.icon} text-sm`} />
                      {badge.label}
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
