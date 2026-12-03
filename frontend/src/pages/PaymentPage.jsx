import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { processPayment, getEventById, checkLock } from '../services/api'

/* ── Tarih parse yardımcısı (Jackson array formatı desteği) ── */
function parseEventDate(raw) {
  if (!raw) return null
  if (Array.isArray(raw)) {
    const [y, mo, d, h = 0, mi = 0] = raw
    return new Date(y, mo - 1, d, h, mi)
  }
  return new Date(raw)
}

export default function PaymentPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  const { bookingId, bookingIds, eventId, seatCode, seatCodes } = location.state || {}

  // Çoklu ve tekli verileri ortak yapıya dönüştür
  const activeBookingIds = bookingIds || (bookingId ? [bookingId] : [])
  const activeSeatCodes = seatCodes || (seatCode ? [seatCode] : [])

  const [eventInfo, setEventInfo] = useState(null)
  const [step, setStep] = useState('checking') // 'checking' | 'expired' | 'form' | 'processing' | 'success' | 'error'
  const [paymentError, setPaymentError] = useState(null)

  // Kart form state
  const [card, setCard] = useState({
    name: '',
    number: '',
    expiry: '',
    cvv: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (activeBookingIds.length === 0 || !eventId || activeSeatCodes.length === 0) {
      navigate('/')
      return
    }

    // 1. Etkinlik bilgisini çek
    getEventById(eventId).then(setEventInfo).catch(() => {})

    // 2. İlk koltuğun Redis kilidi hâlâ geçerli mi kontrol et (birden fazlası için genelde aynı anda düşerler)
    checkLock(eventId, activeSeatCodes[0])
      .then((isValid) => {
        setStep(isValid ? 'form' : 'expired')
      })
      .catch(() => {
        // Kontrol başarısız olursa yine de formu göster (backend kapalı olabilir)
        setStep('form')
      })
  }, [eventId, navigate]) // dependecy array sadeleştirildi

  const dateObj = eventInfo ? parseEventDate(eventInfo.eventDate) : null
  const formattedDate = dateObj
    ? dateObj.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })
    : '-'
  const formattedTime = dateObj
    ? dateObj.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    : '-'

  const TICKET_COUNT = activeSeatCodes.length
  const TICKET_PRICE = (eventInfo?.price ?? 750) * TICKET_COUNT
  const SERVICE_FEE = Math.round(TICKET_PRICE * 0.1)
  const TOTAL = TICKET_PRICE + SERVICE_FEE

  // Kart numarası formatlama (XXXX XXXX XXXX XXXX)
  const formatCardNumber = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  // Son kullanma tarihi formatlama (MM/YY)
  const formatExpiry = (val) => {
    const clean = val.replace(/\D/g, '').slice(0, 4)
    if (clean.length > 2) return clean.slice(0, 2) + '/' + clean.slice(2)
    return clean
  }

  const validate = () => {
    const e = {}
    if (!card.name.trim()) e.name = 'Kart üzerindeki isim giriniz'
    if (card.number.replace(/\s/g, '').length < 16) e.number = 'Geçerli bir kart numarası giriniz'
    if (card.expiry.length < 5) e.expiry = 'Son kullanma tarihi giriniz (AA/YY)'
    if (card.cvv.length < 3) e.cvv = 'CVV giriniz'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePay = async () => {
    if (!validate()) return
    setStep('processing')
    setPaymentError(null)

    const userEmail = user?.email || ''
    const evName    = eventInfo?.name || eventInfo?.title || ''
    const evDate    = formattedDate + (formattedTime !== '-' ? ' ' + formattedTime : '')

    try {
      // Her rezervasyon için ödeme yap; her birine kendi koltuk kodunu gönder
      const paymentPromises = activeBookingIds.map((id, idx) =>
        processPayment(
          id,
          user?.id ?? user?.userId ?? 1,
          TOTAL / TICKET_COUNT,
          userEmail,
          evName,
          evDate,
          activeSeatCodes[idx] || ''
        )
      )
      await Promise.all(paymentPromises)
      setStep('success')
    } catch (err) {
      setStep('error')
      setPaymentError('Ödeme işlemi sırasında bir hata oluştu. Lütfen tekrar deneyin.')
    }
  }

  /* ── Kontrol ediliyor ── */
  if (step === 'checking' || !eventInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin w-10 h-10 border-4 border-brand border-t-transparent rounded-full mx-auto" />
          <p className="text-dark-300 text-sm">Rezervasyon kontrol ediliyor...</p>
        </div>
      </div>
    )
  }

  /* ── Süre Dolmuş ── */
  if (step === 'expired') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="bg-dark-800/60 border border-dark-600 rounded-3xl p-10 max-w-md w-full text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-amber-500/10 border-2 border-amber-500/40 rounded-full flex items-center justify-center mx-auto">
            <i className="ti ti-clock-exclamation text-4xl text-amber-400" />
          </div>
          <div>
            <h1 className="text-white text-2xl font-black">Süreniz Doldu</h1>
            <p className="text-dark-200 text-sm mt-2 leading-relaxed">
              Bu koltuk için 10 dakikalık rezervasyon süreniz sona erdi.
              Koltuk tekrar müsait hale gelmiş olabilir — yeniden seçebilirsiniz.
            </p>
          </div>

          {eventInfo && (
            <div className="bg-dark-700/50 border border-dark-500 rounded-2xl p-4 text-left space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-dark-300">Etkinlik</span>
                <span className="text-white font-semibold">{eventInfo.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-dark-300">Koltuklar</span>
                <span className="text-white font-semibold">{activeSeatCodes.join(', ')}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-dark-300">Rezervasyon</span>
                <span className="text-amber-400 font-semibold">Süresi Doldu</span>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate(`/events/${eventId}/seats`)}
              className="w-full bg-brand hover:bg-brand/90 text-white font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
            >
              <i className="ti ti-armchair" />
              Koltuğu Yeniden Seç
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-dark-700 hover:bg-dark-600 border border-dark-500 text-white font-semibold py-3 rounded-xl transition-all"
            >
              Ana Sayfaya Dön
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ── Başarılı Ödeme ── */
  if (step === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center px-6">
        <div className="bg-dark-800/60 border border-dark-600 rounded-3xl p-10 max-w-md w-full text-center space-y-6 shadow-2xl">
          <div className="w-20 h-20 bg-green-500/10 border-2 border-green-500/40 rounded-full flex items-center justify-center mx-auto">
            <i className="ti ti-check text-4xl text-green-400" />
          </div>
          <div>
            <h1 className="text-white text-2xl font-black">Ödeme Başarılı!</h1>
            <p className="text-dark-200 text-sm mt-2">
              Biletiniz e-posta adresinize gönderildi. Biletlerim sayfasından görüntüleyebilirsiniz.
            </p>
          </div>
          <div className="bg-dark-700/50 border border-dark-500 rounded-2xl p-4 text-left space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-dark-300">Etkinlik</span>
              <span className="text-white font-semibold">{eventInfo.name}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-dark-300">Koltuk</span>
              <span className="text-white font-semibold">{seatCode}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-dark-300">Tarih</span>
              <span className="text-white font-semibold">{formattedDate}, {formattedTime}</span>
            </div>
            <div className="flex justify-between text-xs border-t border-dark-500 pt-2 mt-2">
              <span className="text-dark-300">Ödenen Tutar</span>
              <span className="text-green-400 font-black">₺{TOTAL.toLocaleString('tr-TR')}</span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/my-bookings')}
              className="w-full bg-brand hover:bg-brand/90 text-white font-bold py-3 rounded-xl transition-all"
            >
              Biletlerime Git
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full bg-dark-700 hover:bg-dark-600 border border-dark-500 text-white font-semibold py-3 rounded-xl transition-all"
            >
              Ana Sayfaya Dön
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* ── Form ve Processing ── */
  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">

      {/* Breadcrumb */}
      <div className="text-xs text-dark-300 flex items-center gap-1.5">
        <span className="cursor-pointer hover:text-white" onClick={() => navigate('/')}>Ana Sayfa</span>
        <i className="ti ti-chevron-right text-[10px]" />
        <span className="cursor-pointer hover:text-white" onClick={() => navigate(-1)}>{eventInfo.name}</span>
        <i className="ti ti-chevron-right text-[10px]" />
        <span className="text-white font-semibold">Ödeme</span>
      </div>

      <h1 className="text-white text-2xl font-black uppercase tracking-tight">Ödeme İşlemi</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* SOL: Kart Formu */}
        <div className="lg:col-span-7 space-y-6">

          {/* Kart Önizlemesi */}
          <div
            className="relative rounded-2xl p-6 overflow-hidden shadow-2xl h-44"
            style={{ background: 'linear-gradient(135deg, #4f1f9e 0%, #7c3aed 50%, #a855f7 100%)' }}
          >
            {/* Dekoratif daireler */}
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/5 rounded-full" />
            <div className="absolute -bottom-8 -left-8 w-36 h-36 bg-white/5 rounded-full" />

            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start">
                <div className="w-10 h-8 bg-yellow-300/80 rounded-md" />
                <i className="ti ti-wifi text-white/40 text-2xl rotate-90" />
              </div>
              <div>
                <div className="text-white/80 font-mono text-lg tracking-widest mb-2">
                  {card.number || '•••• •••• •••• ••••'}
                </div>
                <div className="flex justify-between items-end">
                  <div>
                    <div className="text-white/50 text-[9px] uppercase tracking-wider">Kart Sahibi</div>
                    <div className="text-white text-sm font-semibold">{card.name || 'AD SOYAD'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-white/50 text-[9px] uppercase tracking-wider">Son Kullanma</div>
                    <div className="text-white text-sm font-semibold">{card.expiry || 'AA/YY'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Alanları */}
          <div className="bg-dark-800/40 border border-dark-600 rounded-2xl p-6 space-y-5 shadow-xl">
            <h2 className="text-white font-bold text-base">Kart Bilgileri</h2>

            {/* Kart Üzerindeki İsim */}
            <div>
              <label className="text-dark-300 text-xs font-semibold block mb-1.5 uppercase tracking-wider">Kart Üzerindeki İsim</label>
              <input
                type="text"
                placeholder="JOHN DOE"
                value={card.name}
                onChange={e => setCard({ ...card, name: e.target.value.toUpperCase() })}
                className={`w-full bg-dark-700 border ${errors.name ? 'border-red-500/60' : 'border-dark-500'} rounded-xl px-4 py-3 text-white text-sm placeholder-dark-400 focus:outline-none focus:border-brand transition-colors`}
              />
              {errors.name && <p className="text-red-400 text-xs mt-1">{errors.name}</p>}
            </div>

            {/* Kart Numarası */}
            <div>
              <label className="text-dark-300 text-xs font-semibold block mb-1.5 uppercase tracking-wider">Kart Numarası</label>
              <input
                type="text"
                placeholder="0000 0000 0000 0000"
                value={card.number}
                onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                className={`w-full bg-dark-700 border ${errors.number ? 'border-red-500/60' : 'border-dark-500'} rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-dark-400 focus:outline-none focus:border-brand transition-colors`}
              />
              {errors.number && <p className="text-red-400 text-xs mt-1">{errors.number}</p>}
            </div>

            {/* Son Kullanma + CVV */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-dark-300 text-xs font-semibold block mb-1.5 uppercase tracking-wider">Son Kullanma</label>
                <input
                  type="text"
                  placeholder="AA/YY"
                  value={card.expiry}
                  onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                  className={`w-full bg-dark-700 border ${errors.expiry ? 'border-red-500/60' : 'border-dark-500'} rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-dark-400 focus:outline-none focus:border-brand transition-colors`}
                />
                {errors.expiry && <p className="text-red-400 text-xs mt-1">{errors.expiry}</p>}
              </div>
              <div>
                <label className="text-dark-300 text-xs font-semibold block mb-1.5 uppercase tracking-wider">CVV / CVC</label>
                <input
                  type="password"
                  placeholder="•••"
                  maxLength={4}
                  value={card.cvv}
                  onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  className={`w-full bg-dark-700 border ${errors.cvv ? 'border-red-500/60' : 'border-dark-500'} rounded-xl px-4 py-3 text-white text-sm font-mono placeholder-dark-400 focus:outline-none focus:border-brand transition-colors`}
                />
                {errors.cvv && <p className="text-red-400 text-xs mt-1">{errors.cvv}</p>}
              </div>
            </div>

            {/* Ödeme Hatası */}
            {step === 'error' && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 flex items-center gap-3">
                <i className="ti ti-alert-circle text-red-400 text-lg" />
                <p className="text-red-300 text-sm">{paymentError}</p>
              </div>
            )}

            {/* Ödeme Butonu */}
            <button
              onClick={handlePay}
              disabled={step === 'processing'}
              className="w-full flex items-center justify-center gap-3 bg-brand hover:bg-brand/90 disabled:opacity-60 disabled:cursor-not-allowed text-white font-black text-base py-4 rounded-xl transition-all shadow-lg shadow-brand/20"
            >
              {step === 'processing' ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                  İşleniyor...
                </>
              ) : (
                <>
                  <i className="ti ti-lock text-lg" />
                  ₺{TOTAL.toLocaleString('tr-TR')} Güvenli Öde
                </>
              )}
            </button>

            <p className="text-dark-400 text-[11px] text-center flex items-center justify-center gap-1.5">
              <i className="ti ti-shield-lock text-dark-300" />
              256-bit SSL şifreleme ile güvence altındadır
            </p>
          </div>
        </div>

        {/* SAĞ: Sipariş Özeti */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-dark-800/40 border border-dark-600 rounded-2xl p-6 space-y-5 shadow-xl sticky top-8">
            <h2 className="text-white font-bold text-sm uppercase tracking-wider">Sipariş Özeti</h2>

            {/* Etkinlik Bilgisi */}
            <div className="flex items-start gap-4 pb-4 border-b border-dark-600/50">
              <div className="w-12 h-12 bg-brand/20 border border-brand/30 rounded-xl flex items-center justify-center flex-shrink-0">
                <i className="ti ti-ticket text-brand text-2xl" />
              </div>
              <div className="min-w-0">
                <h3 className="text-white text-sm font-bold leading-tight truncate">{eventInfo.name}</h3>
                <p className="text-dark-300 text-xs mt-1">{eventInfo.venue}, {eventInfo.city}</p>
                <p className="text-dark-300 text-xs">{formattedDate}</p>
                <p className="text-dark-300 text-xs">Saat {formattedTime}</p>
              </div>
            </div>

            {/* Koltuklar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <i className="ti ti-armchair text-brand text-base" />
                <span className="text-dark-300 text-sm">Koltuklar ({TICKET_COUNT})</span>
              </div>
              <span className="text-white font-bold text-sm">{activeSeatCodes.join(', ')}</span>
            </div>

            {/* Fiyat Detayı */}
            <div className="border-t border-dark-600/50 pt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-dark-300">Bilet Fiyatı</span>
                <span className="text-white">₺{TICKET_PRICE.toLocaleString('tr-TR')}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-300">Hizmet Bedeli</span>
                <span className="text-white">₺{SERVICE_FEE.toLocaleString('tr-TR')}</span>
              </div>
              <div className="flex justify-between text-base font-black border-t border-dark-500 pt-3 mt-1">
                <span className="text-white">Toplam</span>
                <span className="text-brand">₺{TOTAL.toLocaleString('tr-TR')}</span>
              </div>
            </div>

            {/* Güven Rozetleri */}
            <div className="border-t border-dark-600/50 pt-4 space-y-2">
              <div className="flex items-center gap-2 text-xs text-dark-300">
                <i className="ti ti-shield-check text-green-400 text-base" />
                Güvenli ödeme altyapısı
              </div>
              <div className="flex items-center gap-2 text-xs text-dark-300">
                <i className="ti ti-certificate text-yellow-400 text-base" />
                PCI DSS uyumlu
              </div>
              <div className="flex items-center gap-2 text-xs text-dark-300">
                <i className="ti ti-refresh text-blue-400 text-base" />
                Anında bilet teslimi
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
