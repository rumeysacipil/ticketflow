import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import EventCard from '../components/ui/EventCard'
import UpcomingEventItem from '../components/ui/UpcomingEventItem'
import CategoryFilter from '../components/ui/CategoryFilter'
import { getAllEvents, getEventsByCategory } from '../services/api'

// Favoriler localStorage yardımcı fonksiyonları
const getFavorites = () => JSON.parse(localStorage.getItem('tf_favorites') || '[]')
const toggleFavorite = (id) => {
  const favs = getFavorites()
  const next = favs.includes(id) ? favs.filter(f => f !== id) : [...favs, id]
  localStorage.setItem('tf_favorites', JSON.stringify(next))
  return next
}

export default function HomePage() {
  const navigate = useNavigate()

  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [favorites, setFavorites] = useState(getFavorites())

  // Filtre paneli state
  const [showFilters, setShowFilters] = useState(false)
  const [filterCity, setFilterCity] = useState('Tümü')
  const [filterPriceMax, setFilterPriceMax] = useState(5000)
  const [filterOnlyFavorites, setFilterOnlyFavorites] = useState(false)

  const queryParams = new URLSearchParams(window.location.search)
  const categoryFromUrl = queryParams.get('category') || 'Tümü'
  const [activeCategory, setActiveCategory] = useState(categoryFromUrl)

  useEffect(() => {
    setActiveCategory(categoryFromUrl)
  }, [categoryFromUrl])

  useEffect(() => {
    setLoading(true)
    setError(null)
    const fetchEvents = activeCategory === 'Tümü'
      ? getAllEvents()
      : getEventsByCategory(activeCategory)

    fetchEvents
      .then(setEvents)
      .catch(() => setError('Etkinlikler yüklenemedi. Backend servislerinin çalıştığından emin olun.'))
      .finally(() => setLoading(false))
  }, [activeCategory])

  const parseEventDate = (dateVal) => {
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour, minute] = dateVal
      return new Date(year, month - 1, day, hour || 0, minute || 0)
    }
    return new Date(dateVal)
  }

  // Şehir listesi
  const cities = ['Tümü', ...new Set(events.map(e => e.city).filter(Boolean))]

  // Ortak filtre uygulaması
  const applyFilters = useCallback((list) => {
    const term = searchTerm.toLowerCase()
    return list.filter(e => {
      const matchSearch = !term ||
        e.name.toLowerCase().startsWith(term) ||
        (e.venue && e.venue.toLowerCase().startsWith(term)) ||
        (e.city && e.city.toLowerCase().startsWith(term))
      const matchCity = filterCity === 'Tümü' || e.city === filterCity
      const matchPrice = !e.price || e.price <= filterPriceMax
      const matchFav = !filterOnlyFavorites || favorites.includes(e.id)
      return matchSearch && matchCity && matchPrice && matchFav
    })
  }, [searchTerm, filterCity, filterPriceMax, filterOnlyFavorites, favorites])

  const filteredEvents = applyFilters(events)

  // Son dakika fırsatları — sonraki 7 gün içindeki etkinlikler
  const now = new Date()
  const in7days = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
  const lastMinuteEvents = events
    .filter(e => {
      const d = parseEventDate(e.eventDate)
      return d >= now && d <= in7days
    })
    .slice(0, 4)

  // Ayın en uygun etkinlikleri — gelecek tüm etkinliklerin en ucuz 4'ü
  const cheapestThisMonth = [...events]
    .filter(e => {
      const d = parseEventDate(e.eventDate)
      return d >= now && e.price
    })
    .sort((a, b) => a.price - b.price)
    .slice(0, 4)

  // Yaklaşan etkinlikler
  const upcomingEvents = [...filteredEvents]
    .sort((a, b) => parseEventDate(a.eventDate) - parseEventDate(b.eventDate))
    .slice(0, 5)

  const handleEventClick = (eventId) => navigate(`/events/${eventId}/seats`)

  const handleToggleFavorite = (e, eventId) => {
    e.stopPropagation()
    const next = toggleFavorite(eventId)
    setFavorites(next)

    // Tarayıcı bildirimi
    if (Notification.permission === 'granted' && next.includes(eventId)) {
      new Notification('TicketFlow', {
        body: 'Etkinlik favorilere eklendi! 🎟️',
        icon: '/favicon.ico',
      })
    } else if (Notification.permission === 'default' && next.includes(eventId)) {
      Notification.requestPermission()
    }
  }

  // Öne çıkan slaytlar
  const featuredSlides = [
    {
      id: 'e-k5',
      title: 'Mor ve Ötesi Senfonik',
      description: 'Efsanevi rock grubu Mor ve Ötesi, senfonik orkestra eşliğinde unutulmaz bir müzik ziyafeti için sahne alıyor.',
      image: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80',
    },
    {
      id: 'e-t3',
      title: 'Amadeus Tiyatro Oyunu',
      description: 'Peter Shaffer tarafından kaleme alınan, dünya müzik tarihinin dâhisi Mozart\'ın hayatını konu alan dev yapım.',
      image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80',
    },
    {
      id: 'e-sp1',
      title: 'Galatasaray - Fenerbahçe Derbisi',
      description: 'Süper Lig heyecanı dev derbiyle doruğa ulaşıyor. Nefesleri kesecek 90 dakikadaki yerinizi şimdiden ayırtın!',
      image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    }
  ]
  const [activeSlide, setActiveSlide] = useState(0)
  const handleNextSlide = () => setActiveSlide(p => (p + 1) % featuredSlides.length)
  const handlePrevSlide = () => setActiveSlide(p => (p - 1 + featuredSlides.length) % featuredSlides.length)

  return (
    <div>

      {/* ───────── HERO & ARAMA ALANI ───────── */}
      <div className="bg-dark-900 px-8 pt-10 pb-8 text-center border-b border-dark-700">
        <span className="inline-block bg-dark-700 border border-dark-500 text-dark-300 text-xs px-3 py-1 rounded-full mb-4 tracking-wide">
          Türkiye'nin bilet platformu
        </span>
        <h1 className="text-white text-3xl md:text-4xl font-medium leading-tight mb-2">
          Etkinlikleri keşfet, <span className="text-brand">anıları yakala</span>
        </h1>

        {/* Arama + Filtre Butonu */}
        <div className="flex items-center max-w-lg mx-auto mb-4 gap-2">
          <div className="flex items-center bg-dark-700 border border-dark-500 rounded-xl px-4 py-2.5 flex-1 gap-2.5">
            <i className="ti ti-search text-dark-300 text-lg" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Etkinlik, sanatçı veya mekan ara..."
              className="bg-transparent outline-none text-white text-[15px] placeholder-dark-400 flex-1"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="text-dark-400 hover:text-white transition-colors">
                <i className="ti ti-x text-sm" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(p => !p)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
              showFilters
                ? 'bg-brand border-brand text-white'
                : 'bg-dark-700 border-dark-500 text-dark-200 hover:border-dark-400'
            }`}
          >
            <i className="ti ti-sliders text-base" />
            Filtre
            {(filterCity !== 'Tümü' || filterPriceMax < 5000 || filterOnlyFavorites) && (
              <span className="w-2 h-2 bg-amber-400 rounded-full" />
            )}
          </button>
        </div>

        {/* Filtre Paneli */}
        {showFilters && (
          <div className="max-w-lg mx-auto mb-4 bg-dark-800/80 border border-dark-500 rounded-2xl p-5 text-left space-y-5 shadow-2xl backdrop-blur-sm">
            {/* Şehir */}
            <div>
              <label className="text-dark-300 text-xs font-bold uppercase tracking-wider mb-2 block">Şehir</label>
              <div className="flex flex-wrap gap-2">
                {cities.map(city => (
                  <button
                    key={city}
                    onClick={() => setFilterCity(city)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition-all ${
                      filterCity === city
                        ? 'bg-brand border-brand text-white'
                        : 'bg-dark-700 border-dark-600 text-dark-200 hover:border-dark-400'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            {/* Fiyat Aralığı */}
            <div>
              <label className="text-dark-300 text-xs font-bold uppercase tracking-wider mb-2 flex justify-between">
                <span>Maksimum Fiyat</span>
                <span className="text-brand font-black">₺{filterPriceMax.toLocaleString('tr-TR')}</span>
              </label>
              <input
                type="range"
                min={0}
                max={5000}
                step={50}
                value={filterPriceMax}
                onChange={e => setFilterPriceMax(Number(e.target.value))}
                className="w-full accent-brand cursor-pointer"
              />
              <div className="flex justify-between text-dark-500 text-[10px] mt-1">
                <span>₺0</span>
                <span>₺5.000</span>
              </div>
            </div>

            {/* Sadece Favoriler */}
            <div className="flex items-center justify-between">
              <label className="text-dark-200 text-sm font-semibold flex items-center gap-2">
                <i className="ti ti-heart text-brand" />
                Sadece Favori Etkinlikler
              </label>
              <button
                onClick={() => setFilterOnlyFavorites(p => !p)}
                className={`w-11 h-6 rounded-full transition-all relative ${filterOnlyFavorites ? 'bg-brand' : 'bg-dark-600'}`}
              >
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${filterOnlyFavorites ? 'left-5' : 'left-0.5'}`} />
              </button>
            </div>

            {/* Filtreyi Temizle */}
            <button
              onClick={() => { setFilterCity('Tümü'); setFilterPriceMax(5000); setFilterOnlyFavorites(false) }}
              className="w-full text-xs text-dark-400 hover:text-white transition-colors py-1"
            >
              Filtreleri Temizle
            </button>
          </div>
        )}

        {/* Kategori filtreleri */}
        <CategoryFilter active={activeCategory} />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-12">

        {/* ───────── ÖNE ÇIKAN SLIDER ───────── */}
        {!loading && !error && searchTerm === '' && activeCategory === 'Tümü' && !filterOnlyFavorites && (
          <div className="space-y-4">
            <div className="relative w-full h-[320px] md:h-[400px] bg-dark-800 border border-dark-600 rounded-2xl overflow-hidden group shadow-2xl">
              <img
                src={featuredSlides[activeSlide].image}
                alt=""
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-20 scale-105 pointer-events-none"
              />
              <img
                src={featuredSlides[activeSlide].image}
                alt={featuredSlides[activeSlide].title}
                className="w-full h-full object-cover brightness-[0.7] transition-all duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/30 to-transparent" />
              <button onClick={handlePrevSlide} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-900/60 border border-dark-600/40 text-white rounded-full flex items-center justify-center hover:bg-brand transition-colors z-20">
                <i className="ti ti-chevron-left text-lg" />
              </button>
              <button onClick={handleNextSlide} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-dark-900/60 border border-dark-600/40 text-white rounded-full flex items-center justify-center hover:bg-brand transition-colors z-20">
                <i className="ti ti-chevron-right text-lg" />
              </button>
              <div className="absolute bottom-6 left-6 md:left-12 right-6 md:right-12 flex flex-col md:flex-row md:items-end justify-between gap-4 z-10">
                <div className="max-w-xl space-y-2">
                  <span className="bg-brand text-white text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider">
                    Öne Çıkan Etkinlik
                  </span>
                  <h2 className="text-white text-xl md:text-3xl font-bold tracking-tight drop-shadow-md">
                    {featuredSlides[activeSlide].title}
                  </h2>
                  <p className="text-dark-200 text-xs md:text-sm line-clamp-2 md:line-clamp-none">
                    {featuredSlides[activeSlide].description}
                  </p>
                </div>
                <button
                  onClick={() => handleEventClick(featuredSlides[activeSlide].id)}
                  className="bg-brand hover:bg-brand-hover text-white text-sm font-semibold px-6 py-3 rounded-xl transition-all shadow-lg shadow-brand/20 shrink-0"
                >
                  BİLETLERİ GÖR
                </button>
              </div>
              <div className="absolute top-4 right-4 flex gap-1.5 z-20">
                {featuredSlides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveSlide(i)}
                    className={`h-2 rounded-full transition-all duration-300 ${i === activeSlide ? 'bg-brand w-5' : 'bg-white/40 hover:bg-white/70 w-2'}`}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ───────── SON DAKİKA FIRSATLARI (48 SAAT) ───────── */}
        {!loading && !error && lastMinuteEvents.length > 0 && searchTerm === '' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-white text-lg font-bold uppercase tracking-wide border-l-2 border-red-500 pl-3">
                Son Dakika Fırsatları
              </h2>
              <span className="flex items-center gap-1.5 bg-red-500/10 border border-red-500/30 text-red-400 text-[11px] font-bold px-2.5 py-1 rounded-full animate-pulse">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                BU HAFTA
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {lastMinuteEvents.map(event => (
                <div
                  key={event.id}
                  onClick={() => handleEventClick(event.id)}
                  className="relative bg-dark-800/50 border border-red-500/20 hover:border-red-500/50 rounded-2xl overflow-hidden cursor-pointer transition-all group hover:shadow-lg hover:shadow-red-500/10"
                >
                  <div className="absolute top-2 left-2 z-10 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                    SON DAKİKA
                  </div>
                  <button
                    onClick={(e) => handleToggleFavorite(e, event.id)}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-dark-900/60 rounded-full flex items-center justify-center hover:bg-brand transition-colors"
                  >
                    <i className={`ti ti-heart text-sm ${favorites.includes(event.id) ? 'text-red-400' : 'text-white/60'}`} />
                  </button>
                  <div className="p-4 pt-10">
                    <p className="text-white font-bold text-sm truncate">{event.name}</p>
                    <p className="text-dark-300 text-xs mt-1 truncate">{event.venue}</p>
                    {event.price && (
                      <p className="text-red-400 font-black text-sm mt-2">₺{event.price.toLocaleString('tr-TR')}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ───────── AYIN EN UYGUN ETKİNLİKLERİ ───────── */}
        {!loading && !error && cheapestThisMonth.length > 0 && searchTerm === '' && activeCategory === 'Tümü' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <h2 className="text-white text-lg font-bold uppercase tracking-wide border-l-2 border-green-500 pl-3">
                En Uygun Etkinlikler
              </h2>
              <span className="bg-green-500/10 border border-green-500/30 text-green-400 text-[11px] font-bold px-2.5 py-1 rounded-full">
                💸 EN UYGUN
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {cheapestThisMonth.map((event, i) => (
                <div
                  key={event.id}
                  onClick={() => handleEventClick(event.id)}
                  className="relative bg-dark-800/50 border border-green-500/20 hover:border-green-500/50 rounded-2xl overflow-hidden cursor-pointer transition-all group hover:shadow-lg hover:shadow-green-500/10"
                >
                  {/* Sıralama rozeti */}
                  <div className={`absolute top-2 left-2 z-10 text-xs font-black px-2 py-0.5 rounded-full ${
                    i === 0 ? 'bg-yellow-400 text-dark-900' :
                    i === 1 ? 'bg-gray-300 text-dark-900' :
                    i === 2 ? 'bg-amber-600 text-white' :
                               'bg-dark-600 text-white'
                  }`}>
                    #{i + 1}
                  </div>
                  <button
                    onClick={(e) => handleToggleFavorite(e, event.id)}
                    className="absolute top-2 right-2 z-10 w-7 h-7 bg-dark-900/60 rounded-full flex items-center justify-center hover:bg-brand transition-colors"
                  >
                    <i className={`ti ti-heart text-sm ${favorites.includes(event.id) ? 'text-red-400' : 'text-white/60'}`} />
                  </button>
                  <div className="p-4 pt-10">
                    <p className="text-white font-bold text-sm truncate">{event.name}</p>
                    <p className="text-dark-300 text-xs mt-1 truncate">{event.city}</p>
                    {event.price && (
                      <p className="text-green-400 font-black text-sm mt-2">₺{event.price.toLocaleString('tr-TR')}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ───────── TÜM ETKİNLİKLER ───────── */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-white text-lg font-bold uppercase tracking-wide border-l-2 border-brand pl-3">
              {filterOnlyFavorites ? 'Favori Etkinlikler' : activeCategory === 'Tümü' ? 'Tüm Etkinlikler' : activeCategory}
            </h2>
            {filteredEvents.length > 0 && (
              <span className="text-dark-400 text-xs">{filteredEvents.length} etkinlik</span>
            )}
          </div>

          {loading && <p className="text-dark-300 text-sm">Etkinlikler yükleniyor...</p>}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          {!loading && !error && filteredEvents.length === 0 && (
            <div className="text-center py-12 space-y-3">
              <i className="ti ti-search-off text-dark-500 text-4xl block" />
              <p className="text-dark-300 text-sm">Aradığınız kriterlere uygun etkinlik bulunamadı.</p>
              <button
                onClick={() => { setSearchTerm(''); setFilterCity('Tümü'); setFilterPriceMax(5000); setFilterOnlyFavorites(false) }}
                className="text-brand text-xs hover:underline"
              >
                Filtreleri temizle
              </button>
            </div>
          )}
          {!loading && !error && filteredEvents.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filteredEvents.map(event => (
                <div key={event.id} className="relative group">
                  <EventCard
                    event={event}
                    onClick={() => handleEventClick(event.id)}
                  />
                  {/* Favori Butonu */}
                  <button
                    onClick={(e) => handleToggleFavorite(e, event.id)}
                    className={`absolute top-2 right-2 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-lg ${
                      favorites.includes(event.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-dark-900/70 text-white/60 opacity-0 group-hover:opacity-100 hover:bg-brand hover:text-white'
                    }`}
                  >
                    <i className={`ti ${favorites.includes(event.id) ? 'ti-heart-filled' : 'ti-heart'} text-sm`} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ───────── YAKLAŞAN ETKİNLİKLER ───────── */}
        {!loading && !error && upcomingEvents.length > 0 && (
          <div className="space-y-4 pb-6">
            <h2 className="text-white text-lg font-bold uppercase tracking-wide border-l-2 border-brand pl-3">Yaklaşan Etkinlikler</h2>
            <div className="bg-dark-800/40 border border-dark-600 rounded-2xl px-4 divide-y divide-dark-700/60">
              {upcomingEvents.map(event => (
                <UpcomingEventItem
                  key={event.id}
                  event={event}
                  onClick={() => handleEventClick(event.id)}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
