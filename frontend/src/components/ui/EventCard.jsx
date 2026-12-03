/**
 * Etkinlik kartı bileşeni.
 * Ana sayfadaki "Popüler Etkinlikler" grid'inde kullanılır.
 *
 * Kategoriye göre renk ve ikon değişir:
 *   Konser  → indigo + müzik ikonu
 *   Spor    → yeşil + kupa ikonu
 *   Tiyatro → turuncu + tiyatro maskesi ikonu
 */

const categoryStyles = {
  Konser:    { bg: 'bg-[#1e1e2e]', badge: 'bg-brand',     icon: 'ti-music',           iconColor: 'text-brand' },
  Spor:      { bg: 'bg-[#1e2e1e]', badge: 'bg-green-600', icon: 'ti-trophy',          iconColor: 'text-green-500' },
  Tiyatro:   { bg: 'bg-[#2e1e1e]', badge: 'bg-amber-600', icon: 'ti-masks-theater',   iconColor: 'text-amber-500' },
  Festival:  { bg: 'bg-[#2e1e2e]', badge: 'bg-pink-600',  icon: 'ti-confetti',        iconColor: 'text-pink-500' },
  'Stand-up':{ bg: 'bg-[#1e2e2e]', badge: 'bg-cyan-600',  icon: 'ti-microphone',      iconColor: 'text-cyan-500' },
}

const defaultStyle = { bg: 'bg-dark-700', badge: 'bg-dark-400', icon: 'ti-ticket', iconColor: 'text-dark-200' }

// LocalDateTime array'ini [YYYY, MM, DD, HH, mm] veya ISO string'i JavaScript Date objesine çeviren yardımcı fonksiyon
const parseEventDate = (dateVal) => {
  if (Array.isArray(dateVal)) {
    const [year, month, day, hour, minute] = dateVal
    return new Date(year, month - 1, day, hour || 0, minute || 0)
  }
  return new Date(dateVal)
}

export default function EventCard({ event, onClick }) {
  const style = categoryStyles[event.category] || defaultStyle
  const eventDateObj = parseEventDate(event.eventDate)

  const formattedDate = eventDateObj.toLocaleDateString('tr-TR', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
  const formattedTime = eventDateObj.toLocaleTimeString('tr-TR', {
    hour: '2-digit', minute: '2-digit'
  })

  return (
    <div
      onClick={onClick}
      className="bg-dark-800 border border-dark-600 rounded-xl overflow-hidden cursor-pointer hover:border-dark-400 transition-colors group"
    >
      {/* Görsel alanı — ikon placeholder */}
      <div className={`relative w-full h-32 ${style.bg} flex items-center justify-center overflow-hidden`}>
        <i className={`ti ${style.icon} text-3xl ${style.iconColor} opacity-60`} />
        <span className={`absolute top-2 left-2 ${style.badge} text-white text-xs px-2 py-1 rounded z-10 shadow-md`}>
          {event.category}
        </span>
      </div>

      {/* Kart içeriği */}
      <div className="p-3">
        <h3 className="text-dark-100 text-sm font-medium mb-2 truncate">
          {event.name}
        </h3>

        <div className="flex flex-col gap-1 mb-3">
          <span className="text-dark-300 text-xs flex items-center gap-1">
            <i className="ti ti-map-pin text-[13px]" />
            {event.venue}, {event.city}
          </span>
          <span className="text-dark-300 text-xs flex items-center gap-1">
            <i className="ti ti-calendar text-[13px]" />
            {formattedDate}
          </span>
          <span className="text-dark-300 text-xs flex items-center gap-1">
            <i className="ti ti-clock text-[13px]" />
            {formattedTime}
          </span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-white text-base font-medium">₺{event.price}</span>
          <button
            className={`${style.badge} text-white text-xs px-3 py-1.5 rounded-lg group-hover:opacity-90 transition-opacity`}
          >
            Bilet Al
          </button>
        </div>
      </div>
    </div>
  )
}
