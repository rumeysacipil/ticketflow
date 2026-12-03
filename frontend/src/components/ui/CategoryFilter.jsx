/**
 * Hero alanındaki kategori filtre butonları.
 * Seçili kategori brand renginde, diğerleri nötr gri.
 */

const categories = [
  { label: 'Tümü',      icon: null },
  { label: 'Konser',    icon: 'ti-music' },
  { label: 'Tiyatro',   icon: 'ti-masks-theater' },
  { label: 'Festival',  icon: 'ti-confetti' },
  { label: 'Spor',      icon: 'ti-trophy' },
  { label: 'Stand-up',  icon: 'ti-microphone' },
]

import { useNavigate } from 'react-router-dom'

export default function CategoryFilter({ active }) {
  const navigate = useNavigate()

  const handleCategoryClick = (label) => {
    if (label === 'Tümü') {
      navigate('/')
    } else {
      const urlMapping = {
        'Konser': 'konserler',
        'Tiyatro': 'tiyatrolar',
        'Stand-up': 'stand-up',
        'Spor': 'spor'
      }
      const target = urlMapping[label] || label.toLowerCase()
      navigate(`/category/${target}`)
    }
  }

  return (
    <div className="flex gap-2 justify-center flex-wrap">
      {categories.map((cat) => {
        const isActive = active === cat.label
        return (
          <button
            key={cat.label}
            onClick={() => handleCategoryClick(cat.label)}
            className={`text-sm px-4 py-1.5 rounded-full border transition-colors flex items-center gap-1.5
              ${isActive
                ? 'bg-brand border-brand text-white'
                : 'bg-dark-700 border-dark-600 text-dark-200 hover:border-dark-400'
              }`}
          >
            {cat.icon && <i className={`ti ${cat.icon} text-[14px]`} />}
            {cat.label}
          </button>
        )
      })}
    </div>
  )
}
