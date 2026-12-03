/**
 * "Yaklaşan Etkinlikler" listesindeki tek satır.
 * Sol tarafta tarih kutusu, ortada bilgi, sağda fiyat.
 */
const parseEventDate = (dateVal) => {
  if (Array.isArray(dateVal)) {
    const [year, month, day, hour, minute] = dateVal
    return new Date(year, month - 1, day, hour || 0, minute || 0)
  }
  return new Date(dateVal)
}

export default function UpcomingEventItem({ event, onClick }) {
  const dateObj = parseEventDate(event.eventDate)
  const day = dateObj.toLocaleDateString('tr-TR', { day: '2-digit' })
  const month = dateObj.toLocaleDateString('tr-TR', { month: 'short' }).toUpperCase()

  return (
    <div
      onClick={onClick}
      className="flex items-center gap-4 py-3.5 border-b border-dark-700 last:border-0 cursor-pointer hover:bg-dark-800/50 transition-colors px-2 -mx-2 rounded-lg"
    >
      {/* Tarih kutusu */}
      <div className="bg-dark-700 border border-dark-500 rounded-lg px-3 py-2 text-center min-w-[52px]">
        <div className="text-white text-lg font-medium leading-none">{day}</div>
        <div className="text-dark-300 text-[11px] mt-0.5">{month}</div>
      </div>

      {/* Etkinlik bilgisi */}
      <div className="flex-1 min-w-0">
        <h4 className="text-dark-100 text-sm font-medium truncate">{event.name}</h4>
        <p className="text-dark-300 text-xs mt-0.5">{event.venue}, {event.city}</p>
      </div>

      {/* Fiyat */}
      <div className="text-dark-100 text-sm font-medium">₺{event.price}</div>
    </div>
  )
}
