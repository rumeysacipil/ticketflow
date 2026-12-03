/**
 * Tek bir koltuk butonu.
 *
 * Durumlar:
 *   AVAILABLE → yeşil, tıklanabilir
 *   LOCKED    → sarı, tıklanamaz (başka biri seçiyor, Redis'te kilitli)
 *   SOLD      → kırmızı, tıklanamaz (satıldı)
 *   selected  → mavi (bu bizim local state'imiz, kullanıcının kendi seçimi)
 */
export default function Seat({ seatCode, status, isSelected, onClick }) {

  const getStyles = () => {
    if (isSelected) {
      return 'bg-brand border-brand-light text-white'
    }
    switch (status) {
      case 'AVAILABLE':
        return 'bg-[#16331f] border-green-500 text-green-500 hover:border-green-400 cursor-pointer'
      case 'LOCKED':
        return 'bg-[#332b16] border-amber-500 text-amber-500 opacity-60 cursor-not-allowed'
      case 'SOLD':
        return 'bg-[#331616] border-red-500 text-red-500 opacity-50 cursor-not-allowed'
      default:
        return 'bg-dark-700 border-dark-500 text-dark-300'
    }
  }

  const clickable = status === 'AVAILABLE'

  return (
    <button
      onClick={clickable ? onClick : undefined}
      disabled={!clickable}
      className={`w-8 h-8 rounded-md border text-[10px] font-medium flex items-center justify-center transition-colors ${getStyles()}`}
      title={`${seatCode} — ${status === 'AVAILABLE' ? 'Müsait' : status === 'LOCKED' ? 'Şu an seçiliyor' : 'Satıldı'}`}
    >
      {seatCode.replace(/^[A-Z]/, '')}
    </button>
  )
}
