import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Seat from '../components/ui/Seat'
import { getSeats, lockSeat, createBooking, getEventById } from '../services/api'
import { useCountdown } from '../hooks/useCountdown'
import { useAuth } from '../context/AuthContext'

/**
 * Koltuk seçim sayfası — projenin Redis kullanılan en kritik ekranı.
 *
 * AKIŞ:
 * 1. Sayfa açılınca koltuklar çekilir (GET /api/events/{id}/seats)
 *    Bu istek booking-service'te hem PostgreSQL'e hem Redis'e bakar.
 * 2. Her 4 saniyede bir koltuklar yeniden çekilir (polling).
 *    Neden? Başka bir kullanıcı bir koltuğu kilitlerse,
 *    bizim ekranımızda da o koltuğun "LOCKED" (sarı) görünmesi gerekir.
 * 3. Kullanıcı yeşil bir koltuğa tıklar → POST /api/bookings/lock
 *    Bu istek Redis'e SET ... NX EX 600 yazar.
 *    Başarılıysa koltuk bizim ekranımızda mavi (seçili) olur.
 * 4. "Devam Et" butonuna basınca → POST /api/bookings (booking oluşturulur)
 *    ve ödeme sayfasına yönlendirilir.
 * 5. Geri sayım sadece görsel — gerçek süre Redis TTL'de tutuluyor.
 */
export default function SeatSelectionPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  // Kullanıcı giriş yapmamışsa geçici bir guest id üretip tarayıcıda tutalım ki Redis'te kilit atabilsin
  const getGuestId = () => {
    let gid = localStorage.getItem('tf_guest_id')
    if (!gid) {
      gid = 'guest-' + Math.random().toString(36).substring(2, 9)
      localStorage.setItem('tf_guest_id', gid)
    }
    return gid
  }

  const userId = user?.email || getGuestId()

  const [seats, setSeats] = useState([])
  const [selectedSeats, setSelectedSeats] = useState([]) // Çoklu koltuk seçimi için array
  const [loading, setLoading] = useState(true)
  const [locking, setLocking] = useState(false)
  const [error, setError] = useState(null)
  const [eventInfo, setEventInfo] = useState(null)
  const [activeTab, setActiveTab] = useState('list') // 'list' veya 'calendar'

  // ── Koltukları çek ──
  const parseEventDate = (dateVal) => {
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour, minute] = dateVal
      return new Date(year, month - 1, day, hour || 0, minute || 0)
    }
    return new Date(dateVal)
  }

  const fetchSeats = useCallback(() => {
    getSeats(eventId)
      .then(setSeats)
      .catch(() => setError('Koltuklar yüklenemedi.'))
      .finally(() => setLoading(false))
  }, [eventId])

  // İlk yükleme: Koltukları + Etkinlik Detayını Çek + Eğer Login'den yönlendirildiyse seçimleri geri yükle
  useEffect(() => {
    fetchSeats()

    getEventById(eventId)
      .then(setEventInfo)
      .catch((err) => {
        console.error("Etkinlik detayları çekilemedi.", err)
        setError("Etkinlik detayları yüklenemedi. Servisi başlattığınızdan emin olun.")
      })

    // LocalStorage'da kalmış geçici seçimler varsa yükle (giriş yaptıktan sonra dönmüşse)
    const savedSelection = localStorage.getItem('tf_pending_selection')
    if (savedSelection) {
      try {
        const { eventId: savedEventId, seatCodes: savedSeats } = JSON.parse(savedSelection)
        if (savedEventId === eventId) {
          setSelectedSeats(savedSeats)
        }
      } catch (e) {}
      localStorage.removeItem('tf_pending_selection')
    }

    const interval = setInterval(fetchSeats, 4000)
    return () => clearInterval(interval)
  }, [fetchSeats, eventId])

  // ── Geri sayım — seçili koltuk(lar) olduğunda başlar ──
  const { formatted, isExpired } = useCountdown(
    10,
    () => {
      // Süre dolunca seçimi sıfırla, kullanıcı tekrar seçsin
      if (selectedSeats.length > 0) {
        setSelectedSeats([])
        setError('Koltuk kilitlerinizin süresi doldu. Lütfen tekrar seçin.')
      }
    }
  )

  // ── Koltuğa tıklanınca: Redis'e kilit isteği gönder veya kaldır ──
  const handleSeatClick = async (seat) => {
    if (locking) return
    setLocking(true)
    setError(null)

    const isAlreadySelected = selectedSeats.includes(seat.seatCode)

    try {
      if (isAlreadySelected) {
        // Zaten seçilmişse seçimi iptal et
        setSelectedSeats(prev => prev.filter(code => code !== seat.seatCode))
      } else {
        // Yeni koltuk kitleme
        const result = await lockSeat(eventId, seat.seatCode, userId)
        if (result.success) {
          setSelectedSeats(prev => [...prev, seat.seatCode])
        } else {
          setError(result.message || 'Bu koltuk az önce başkası tarafından seçildi.')
          fetchSeats() // listeyi tazele, koltuk artık LOCKED görünsün
        }
      }
    } catch (e) {
      setError('Koltuk seçilirken bir hata oluştu.')
    } finally {
      setLocking(false)
    }
  }

  // ── Devam Et: her seçili koltuk için booking oluştur, ödeme sayfasına git ──
  const handleContinue = async () => {
    if (selectedSeats.length === 0) return
    setError(null)
    
    // EĞER KULLANICI GİRİŞ YAPMAMIŞSA: seçimi kaydet ve Login sayfasına yönlendir!
    if (!user) {
      localStorage.setItem('tf_pending_selection', JSON.stringify({
        eventId,
        seatCodes: selectedSeats
      }))
      navigate('/login', { state: { from: `/events/${eventId}/seats` } })
      return
    }

    setLocking(true)
    try {
      // Tüm koltuklar için paralel olarak booking oluştur
      const bookingPromises = selectedSeats.map(seatCode => 
        createBooking(userId, eventId, seatCode)
      )
      
      const results = await Promise.all(bookingPromises)
      
      const bookingIds = results.map(booking => booking.bookingId || booking.id)
      
      if (bookingIds.some(id => !id)) {
        setError('Bazı rezervasyonlar oluşturulurken bir hata oluştu. Lütfen tekrar deneyin.')
        return
      }

      // Ödeme sayfasına çoklu rezervasyon verisi aktar
      navigate('/payment', {
        state: {
          bookingIds,
          eventId,
          seatCodes: selectedSeats,
        }
      })
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === 'string' ? e.response.data : null) ||
        e?.message ||
        'Rezervasyon oluşturulamadı. Koltuk süresi dolmuş olabilir.'
      setError(msg)
    } finally {
      setLocking(false)
    }
  }

  // ── Koltukları sıra (row) bazında grupla — A, B, C... ──
  const seatsByRow = seats.reduce((acc, seat) => {
    const row = seat.rowName || seat.seatCode[0]
    if (!acc[row]) acc[row] = []
    acc[row].push(seat)
    return acc
  }, {})

  if (loading) {
    return (
      <div className="px-6 py-16 text-center text-dark-300">
        Koltuk haritası yükleniyor...
      </div>
    )
  }

  const dateObj = eventInfo?.eventDate ? parseEventDate(eventInfo.eventDate) : null
  const formattedLongDate = dateObj ? dateObj.toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'long', year: 'numeric', weekday: 'long'
  }) : ''
  const formattedDay = dateObj ? dateObj.toLocaleDateString('tr-TR', { day: 'numeric' }) : ''
  const formattedMonth = dateObj ? dateObj.toLocaleDateString('tr-TR', { month: 'long' }) : ''
  const formattedTime = dateObj ? dateObj.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : ''

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-6">

      {/* Üst Kısım / Yol Gösterici */}
      {eventInfo && (
        <div className="text-xs text-dark-300 flex items-center gap-1.5 mb-2">
          <span className="hover:text-white cursor-pointer transition-colors" onClick={() => navigate('/')}>Ana Sayfa</span>
          <span>/</span>
          <span className="text-brand font-medium">{eventInfo.name}</span>
        </div>
      )}

      {/* Yan Yana Grid Düzeni */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* SOL TARAF: Etkinlik Detayları, Sponsorlar ve Takvim (lg:col-span-7) */}
        {eventInfo && (
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <h1 className="text-white text-xl md:text-3xl font-black uppercase tracking-tight leading-tight">
                {eventInfo.name.toUpperCase()} {formattedLongDate.toUpperCase()}'TA {eventInfo.venue.toUpperCase()}'DA!
              </h1>

              <p className="text-dark-200 text-sm leading-relaxed">
                Güçlü performansı ve dillerden düşmeyen repertuarıyla {eventInfo.name}, dinleyicileriyle {eventInfo.venue} sahnesinde buluşuyor. Harika bir sahne tasarımı ve sürpriz sahne şovlarıyla gerçekleştireceği bu unutulmaz etkinlik için geri sayım başladı!
              </p>

              <p className="text-dark-300 text-xs md:text-sm leading-relaxed">
                Sanatçının sahnedeki büyüleyici enerjisi ve dinleyicileriyle kurduğu o meşhur bağıyla tanınan bu özel etkinlik, {eventInfo.city} şehrinde adından uzun süre söz ettirecek unutulmaz anlara sahne olacak.
              </p>
            </div>

            {/* Etkinlik Takvimi / Seans Bilgisi */}
            <div className="space-y-4">
              <h2 className="text-white text-sm font-bold uppercase tracking-wider">Etkinlik Takvimi</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('list')}
                  className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all ${activeTab === 'list'
                      ? 'bg-brand text-white'
                      : 'bg-dark-800 border border-dark-600 text-dark-200 hover:border-dark-400'
                    }`}
                >
                  Liste
                </button>
                <button
                  onClick={() => setActiveTab('calendar')}
                  className={`text-xs font-semibold px-4 py-2 rounded-lg transition-all ${activeTab === 'calendar'
                      ? 'bg-brand text-white'
                      : 'bg-dark-800 border border-dark-600 text-dark-200 hover:border-dark-400'
                    }`}
                >
                  Takvim
                </button>
              </div>

              {activeTab === 'list' ? (
                /* Seans Satırı (Liste Görünümü) */
                <div className="bg-dark-800/50 border border-dark-600 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-dark-700 border border-dark-500 rounded-xl px-4 py-2 text-center min-w-[70px]">
                      <div className="text-white text-xl font-bold leading-none">{formattedDay}</div>
                      <div className="text-dark-300 text-[10px] uppercase tracking-wider mt-1">{formattedMonth}</div>
                    </div>
                    <div>
                      <h4 className="text-white text-sm font-bold flex items-center gap-2">
                        {eventInfo.name} <span className="bg-green-500/10 text-green-400 border border-green-500/20 text-[10px] px-2 py-0.5 rounded-full font-medium">Satışta</span>
                      </h4>
                      <p className="text-dark-200 text-xs mt-1">{eventInfo.venue}, {eventInfo.city} (Saat: {formattedTime})</p>
                    </div>
                  </div>
                </div>
              ) : (
                /* Biletix Stilinde Tam Kılavuz (Grid) Aylık Takvim */
                <div className="space-y-4">
                  {/* Takvim Başlığı ve Ay/Yıl Seçici Kontrolleri */}
                  <div className="flex items-center justify-end gap-4 text-white text-sm font-semibold mb-2">
                    <button className="text-dark-300 hover:text-white transition-colors">
                      <i className="ti ti-chevron-left text-base" />
                    </button>
                    <div className="text-center">
                      <div>{formattedMonth} {dateObj ? dateObj.getFullYear() : '2026'}</div>
                      <div className="text-[10px] text-dark-300 font-normal">1 Etkinlik</div>
                    </div>
                    <button className="text-dark-300 hover:text-white transition-colors">
                      <i className="ti ti-chevron-right text-base" />
                    </button>
                  </div>

                  {/* Takvim Izgarası (Grid) */}
                  <div className="border border-dark-600 rounded-2xl overflow-hidden bg-dark-800/40">
                    {/* Gün Başlıkları */}
                    <div className="grid grid-cols-7 bg-dark-700/60 text-center py-2.5 border-b border-dark-600 text-white text-[11px] font-bold">
                      <div>Pazartesi</div>
                      <div>Salı</div>
                      <div>Çarşamba</div>
                      <div>Perşembe</div>
                      <div>Cuma</div>
                      <div>Cumartesi</div>
                      <div>Pazar</div>
                    </div>

                    {/* Gün Kareleri (Dinamik Ay Düzeni) */}
                    <div className="grid grid-cols-7 text-dark-400 text-xs divide-x divide-y divide-dark-600/40 border-l border-t border-dark-600/0">
                      {(() => {
                        if (!dateObj) return null;
                        
                        const year = dateObj.getFullYear();
                        const month = dateObj.getMonth(); // 0-11
                        
                        // Ayın ilk gününün haftanın hangi gününe denk geldiği (0: Pazar, 1: Pazartesi ... 6: Cumartesi)
                        const firstDayIndex = new Date(year, month, 1).getDay();
                        // Pazartesi'yi 1. gün yapmak için indeks kaydırma (Biletix standardı)
                        const startOffset = firstDayIndex === 0 ? 6 : firstDayIndex - 1;
                        
                        // Bu ayda kaç gün var?
                        const totalDays = new Date(year, month + 1, 0).getDate();
                        
                        const calendarCells = [];
                        
                        // 1. Önceki aydan kalan boş gün doldurma
                        for (let x = 0; x < startOffset; x++) {
                          calendarCells.push(
                            <div key={`empty-${x}`} className="h-20 p-2 bg-dark-800/15 text-dark-600 opacity-30 font-medium"></div>
                          );
                        }
                        
                        // 2. Ayın kendi günleri
                        for (let day = 1; day <= totalDays; day++) {
                          const dayStr = day.toString();
                          const isEventDay = dateObj && (formattedDay === dayStr);
                          
                          calendarCells.push(
                            <div 
                              key={`day-${day}`}
                              className={`h-20 p-2 flex flex-col justify-between transition-colors relative ${
                                isEventDay ? 'bg-brand/10 border-2 border-brand/50 text-white font-bold' : 'text-dark-300'
                              }`}
                            >
                              <span className="font-medium text-dark-400 block">{day}</span>
                              {isEventDay && (
                                <div className="space-y-1 mt-1 text-[9px] leading-tight z-10">
                                  <span className="bg-green-500 text-white px-1.5 py-0.5 rounded text-[8px] font-bold inline-block">Satışta</span>
                                  <p className="truncate text-white font-medium">{eventInfo.venue}</p>
                                  <p className="text-brand font-bold text-[8px]">{formattedTime} &gt;</p>
                                </div>
                              )}
                            </div>
                          );
                        }
                        
                        return calendarCells;
                      })()}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sponsor Logoları */}
            <div className="border-t border-dark-600/40 pt-6 flex flex-wrap items-center justify-between gap-4 opacity-50">
              <span className="text-dark-300 text-[10px] font-bold tracking-wider">ANADOLU SİGORTA</span>
              <span className="text-dark-300 text-[10px] font-bold tracking-wider">HARBİYE PASS</span>
              <span className="text-dark-300 text-[10px] font-bold tracking-wider">GARENTA</span>
              <span className="text-brand text-xs font-black tracking-widest">BKM</span>
            </div>
          </div>
        )}

        {/* SAĞ TARAF: Koltuk Seçim Haritası ve Bilet İşlemleri (lg:col-span-5) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-dark-800/40 border border-dark-600 rounded-3xl p-6 space-y-6 shadow-xl shadow-black/35">
            <div>
              <h2 className="text-white text-base font-bold uppercase tracking-wider">Koltuk Seçimi</h2>
              <p className="text-dark-300 text-xs mt-1">Müsait bir koltuğa tıklayarak rezervasyonunuzu başlatın</p>
            </div>

            {/* Hata mesajı */}
            {error && (
              <div className="bg-red-950/40 border border-red-800 text-red-400 text-sm rounded-lg px-4 py-2.5">
                {error}
              </div>
            )}

            {/* Sahne göstergesi */}
            <div className="bg-gradient-to-b from-dark-700 to-dark-800 border border-dark-500 rounded-lg text-center py-2 max-w-xs mx-auto">
              <span className="text-dark-300 text-[10px] tracking-[3px]">S A H N E</span>
            </div>

            {/* Koltuk haritası */}
            <div className="flex flex-col items-center gap-2 py-4">
              {Object.entries(seatsByRow).map(([row, rowSeats]) => (
                <div key={row} className="flex items-center gap-1.5">
                  <span className="text-dark-400 text-[11px] w-4 text-right mr-1">{row}</span>
                  {rowSeats.map(seat => (
                    <Seat
                      key={seat.seatCode}
                      seatCode={seat.seatCode}
                      status={seat.status}
                      isSelected={selectedSeats.includes(seat.seatCode)}
                      onClick={() => handleSeatClick(seat)}
                    />
                  ))}
                </div>
              ))}
            </div>

            {/* Renk açıklaması */}
            <div className="flex justify-center gap-5 py-4 border-t border-dark-700/60">
              <LegendItem color="bg-[#16331f] border border-green-500" label="Boş" />
              <LegendItem color="bg-[#331616] border border-red-500 opacity-60" label="Dolu" />
              <LegendItem color="bg-brand" label="Seçili" />
            </div>

            {/* Seçim özeti + devam et */}
            {selectedSeats.length > 0 && (
              <div className="border-t border-dark-700/60 pt-4 space-y-4">
                <div className="bg-dark-700/40 border border-dark-600 rounded-xl px-4 py-3 flex justify-between items-center">
                  <div>
                    <span className="text-dark-300 text-xs block">Seçili Koltuklar ({selectedSeats.length})</span>
                    <span className="text-white text-sm font-semibold">{selectedSeats.join(', ')}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-dark-300 text-xs block">Toplam Tutar</span>
                    <span className="text-brand text-sm font-semibold">
                      ₺{((eventInfo?.price || 0) * selectedSeats.length).toLocaleString('tr-TR')}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleContinue}
                  disabled={isExpired}
                  className="bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-xl py-3.5 w-full transition-colors shadow-lg shadow-brand/10"
                >
                  DEVAM ET — ÖDEMEYE GEÇ ({selectedSeats.length} Bilet)
                </button>

                <p className="text-amber-500 text-[10px] text-center flex items-center justify-center gap-1.5">
                  <i className="ti ti-clock" />
                  Koltuklar {formatted} dakika boyunca sizin için ayrıldı
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

function LegendItem({ color, label }) {
  return (
    <div className="flex items-center gap-1.5 text-dark-300 text-xs">
      <span className={`w-3.5 h-3.5 rounded ${color}`} />
      {label}
    </div>
  )
}
