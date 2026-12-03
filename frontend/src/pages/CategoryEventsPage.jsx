import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getEventsByCategory, getAllEvents } from '../services/api'
import UpcomingEventItem from '../components/ui/UpcomingEventItem'

import concertBanner from '../assets/concert_banner.jpg'
import theatreBanner from '../assets/theatre_banner.jpg'
import standupBanner from '../assets/standup_banner.jpg'
import sportsBanner from '../assets/sports_banner.jpg'

export default function CategoryEventsPage() {
  const { categoryName } = useParams()
  const navigate = useNavigate()
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // URL parametresindeki "muzik", "sahne" gibi değerleri API'deki "Konser", "Tiyatro" gibi değerlere eşleyelim
  const categoryMapping = {
    'konserler': 'Konser',
    'tiyatrolar': 'Tiyatro',
    'stand-up': 'Stand-up',
    'spor': 'Spor'
  }

  const mappedCategory = categoryMapping[categoryName?.toLowerCase()] || 'Konser'

  useEffect(() => {
    setLoading(true)
    setError(null)
    getEventsByCategory(mappedCategory)
      .then(setEvents)
      .catch(() => setError('Etkinlikler yüklenemedi.'))
      .finally(() => setLoading(false))
  }, [mappedCategory])

  const parseEventDate = (dateVal) => {
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour, minute] = dateVal
      return new Date(year, month - 1, day, hour || 0, minute || 0)
    }
    return new Date(dateVal)
  }

  const displayCategoryTitle = categoryName ? categoryName.charAt(0).toUpperCase() + categoryName.slice(1) : 'Etkinlikler'

  // Kategoriye özel dinamik afiş görselleri ve stilleri
  const categoryBanners = {
    'konserler': {
      image: concertBanner,
      title: 'MÜZİK',
      gradient: 'from-blue-600/30'
    },
    'tiyatrolar': {
      image: theatreBanner,
      title: 'SAHNE',
      gradient: 'from-amber-600/30'
    },
    'stand-up': {
      image: standupBanner,
      title: 'STAND-UP',
      gradient: 'from-cyan-600/30'
    },
    'spor': {
      image: sportsBanner,
      title: 'SPOR',
      gradient: 'from-green-600/30'
    }
  }

  const activeBanner = categoryBanners[categoryName?.toLowerCase()] || {
    image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    title: 'ETKİNLİK',
    gradient: 'from-brand/30'
  }

  return (
    <div className="w-full">
      
      {/* ───────── KATEGORİ HERO AFİŞ ALANI (Biletix Stili) ───────── */}
      <div className="relative w-full h-[240px] md:h-[300px] overflow-hidden bg-black border-b border-dark-600">
        
        {/* Arka plandaki bulanık görsel (Boşlukları doldurmak için) */}
        <img 
          src={activeBanner.image} 
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-30 select-none pointer-events-none"
        />

        {/* Ön plandaki orijinal net görsel */}
        <img 
          src={activeBanner.image} 
          alt={activeBanner.title}
          className="relative w-full h-full object-contain object-center brightness-[0.75] z-10"
        />
        
        {/* Karartıcı ve kaynaştırıcı Gradient */}
        <div className={`absolute inset-0 bg-gradient-to-t ${activeBanner.gradient} via-dark-900/40 to-dark-900/60 z-20`} />
        
        {/* Afiş üstündeki yazı */}
        <div className="absolute bottom-6 left-6 md:left-12">
          <h1 className="text-white text-3xl md:text-5xl font-black tracking-wider uppercase drop-shadow-lg select-none">
            {activeBanner.title}
          </h1>
          <div className="w-16 h-1 bg-brand mt-2 rounded-full" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8">
        
        {/* Üst Kısım / Yol Gösterici */}
        <div className="text-xs text-dark-300 mb-6 flex items-center gap-1.5">
          <span className="hover:text-white cursor-pointer transition-colors" onClick={() => navigate('/')}>Ana Sayfa</span>
          <span>/</span>
          <span className="text-brand font-medium">{displayCategoryTitle}</span>
        </div>

        <div className="border-b border-dark-600 pb-5 mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-white text-xl font-bold tracking-tight">{displayCategoryTitle} Listesi</h2>
            <p className="text-dark-300 text-sm mt-1">{events.length} sonuç bulundu.</p>
          </div>
        </div>

      {/* Yükleniyor / Hata Durumları */}
      {loading && <p className="text-dark-300 text-sm">Etkinlikler yükleniyor...</p>}
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {!loading && !error && events.length === 0 && (
        <p className="text-dark-300 text-sm">Bu kategoride şu an aktif etkinlik bulunmuyor.</p>
      )}

      {/* Biletix Tarzı Liste Görünümü */}
      {!loading && !error && events.length > 0 && (
        <div className="bg-dark-800/40 border border-dark-600 rounded-2xl overflow-hidden shadow-xl shadow-black/30">
          
          {/* Liste Başlığı */}
          <div className="grid grid-cols-12 bg-dark-700/60 px-6 py-3 text-dark-300 text-xs font-semibold uppercase tracking-wider border-b border-dark-600/60">
            <div className="col-span-6 md:col-span-7">Etkinlik</div>
            <div className="col-span-3 md:col-span-3">Mekan</div>
            <div className="col-span-3 md:col-span-2 text-right">Tarih / Bilet</div>
          </div>

          {/* Liste Elemanları */}
          <div className="divide-y divide-dark-600/40">
            {events.map((event) => {
              const eventDateObj = parseEventDate(event.eventDate)
              const formattedDate = eventDateObj.toLocaleDateString('tr-TR', {
                weekday: 'short', day: '2-digit', month: '2-digit', year: '2-digit'
              })
              const formattedTime = eventDateObj.toLocaleTimeString('tr-TR', {
                hour: '2-digit', minute: '2-digit'
              })

              return (
                <div 
                  key={event.id}
                  onClick={() => navigate(`/events/${event.id}/seats`)}
                  className="grid grid-cols-12 px-6 py-5 items-center gap-4 hover:bg-dark-700/20 cursor-pointer transition-colors group"
                >
                  {/* Etkinlik Görseli + Başlık */}
                  <div className="col-span-6 md:col-span-7 flex items-center gap-4 min-w-0">
                    <div className="w-16 h-10 md:w-20 md:h-12 bg-brand/10 border border-brand/20 rounded-lg flex items-center justify-center shrink-0 overflow-hidden relative">
                      <i className="ti ti-ticket text-brand text-lg group-hover:scale-110 transition-transform" />
                      <span className="absolute bottom-0 right-0 bg-brand text-white text-[9px] px-1 rounded-tl">
                        ₺{event.price}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-white text-sm font-semibold truncate group-hover:text-brand transition-colors">
                        {event.name}
                      </h4>
                      <span className="inline-block text-[11px] text-green-500 font-medium mt-1">
                        Satışta
                      </span>
                    </div>
                  </div>

                  {/* Mekan */}
                  <div className="col-span-3 md:col-span-3 text-dark-200 text-xs md:text-sm">
                    <div className="font-medium truncate">{event.venue}</div>
                    <div className="text-dark-300 text-xs truncate mt-0.5">{event.city}</div>
                  </div>

                  {/* Tarih & Bilet Al butonu */}
                  <div className="col-span-3 md:col-span-2 flex flex-col md:flex-row items-end md:items-center justify-end gap-3 text-right">
                    <div className="text-dark-200 text-xs font-medium">
                      <div>{formattedDate}</div>
                      <div className="text-dark-300 text-[10px] mt-0.5">{formattedTime}</div>
                    </div>
                    <button className="hidden md:block bg-brand hover:bg-brand-hover text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors shadow-lg shadow-brand/10 group-hover:shadow-brand/20">
                      Bilet Al
                    </button>
                  </div>

                </div>
              )
            })}
          </div>

        </div>
      )}

      </div> {/* max-w-5xl wrapper end */}
    </div> /* w-full wrapper end */
  )
}
