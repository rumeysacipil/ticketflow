import { Link, useNavigate } from 'react-router-dom'
import { useState, useRef, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'

/**
 * Navbar bileşeni.
 * Kullanıcı giriş yapmışsa profil menüsü gösterir,
 * yapmamışsa Giriş / Kayıt butonlarını gösterir.
 */
export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  // Menü dışına tıklayınca kapat
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  // Kullanıcı adının baş harflerini al (Avatar için)
  const getInitials = (name) => {
    if (!name) return '?'
    return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
  }

  return (
    <nav className="bg-dark-900/80 backdrop-blur-xl border-b border-dark-600/80 px-6 py-4 flex items-center justify-between sticky top-0 z-50">

      {/* Logo */}
      <Link to="/" className="text-white font-semibold text-xl tracking-tight flex items-center gap-2 hover:opacity-90 transition-opacity">
        <div className="w-8 h-8 bg-brand/10 border border-brand/30 rounded-lg flex items-center justify-center">
          <i className="ti ti-ticket text-brand text-base" />
        </div>
        <span>Ticket<span className="text-brand">Flow</span></span>
      </Link>

      {/* Navigasyon linkleri */}
      <div className="hidden md:flex items-center gap-8">
        <Link to="/" className="text-dark-200 hover:text-brand text-[14px] font-medium transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[2px] after:bg-brand after:absolute after:bottom-0 after:left-0 after:transition-all">
          Tüm Etkinlikler
        </Link>
        <Link to="/category/konserler" className="text-dark-200 hover:text-brand text-[14px] font-medium transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[2px] after:bg-brand after:absolute after:bottom-0 after:left-0 after:transition-all">
          Konserler
        </Link>
        <Link to="/category/tiyatrolar" className="text-dark-200 hover:text-brand text-[14px] font-medium transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[2px] after:bg-brand after:absolute after:bottom-0 after:left-0 after:transition-all">
          Tiyatrolar
        </Link>
        <Link to="/category/stand-up" className="text-dark-200 hover:text-brand text-[14px] font-medium transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[2px] after:bg-brand after:absolute after:bottom-0 after:left-0 after:transition-all">
          Stand-up
        </Link>
        <Link to="/category/spor" className="text-dark-200 hover:text-brand text-[14px] font-medium transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[2px] after:bg-brand after:absolute after:bottom-0 after:left-0 after:transition-all">
          Spor
        </Link>
      </div>

      {/* Sağ taraf — Giriş/Kayıt veya Profil */}
      <div className="flex items-center gap-3">
        {user ? (
          /* ── Giriş yapılmış — Profil menüsü ── */
          <div className="relative" ref={menuRef}>
            <button
              id="btn-user-menu"
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2.5 bg-dark-800/40 hover:bg-dark-800/80 border border-dark-600 rounded-xl px-3.5 py-2 transition-all group"
            >
              {/* Avatar */}
              <div className="w-6.5 h-6.5 bg-brand/10 border border-brand/20 rounded-lg flex items-center justify-center">
                <span className="text-brand text-xs font-semibold">{getInitials(user.fullName)}</span>
              </div>
              <span className="text-dark-100 text-sm font-medium hidden sm:block max-w-[120px] truncate">
                {user.fullName}
              </span>
              <i className={`ti ti-chevron-down text-dark-300 text-sm transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown menü */}
            {menuOpen && (
              <div className="absolute right-0 top-full mt-2.5 w-56 bg-dark-800/95 backdrop-blur-xl border border-dark-600/80 rounded-2xl shadow-2xl shadow-black/80 py-2 animate-dropdown z-50">
                {/* Kullanıcı bilgisi */}
                <div className="px-4 py-3 border-b border-dark-600/40">
                  <p className="text-dark-100 text-sm font-medium truncate">{user.fullName}</p>
                  <p className="text-dark-400 text-xs truncate mt-0.5">{user.email}</p>
                </div>

                <div className="py-1.5">
                  <button
                    className="w-full text-left px-4 py-2.5 text-dark-200 hover:text-white hover:bg-dark-700/40 text-sm flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setMenuOpen(false)
                      navigate('/my-bookings')
                    }}
                  >
                    <i className="ti ti-ticket text-base text-dark-300" />
                    Biletlerim
                  </button>
                  <button
                    className="w-full text-left px-4 py-2.5 text-dark-200 hover:text-white hover:bg-dark-700/40 text-sm flex items-center gap-3 transition-colors"
                    onClick={() => {
                      setMenuOpen(false)
                      navigate('/account-settings')
                    }}
                  >
                    <i className="ti ti-settings text-base text-dark-300" />
                    Hesap Ayarları
                  </button>
                </div>

                <div className="border-t border-dark-600/40 pt-1.5">
                  <button
                    id="btn-logout"
                    className="w-full text-left px-4 py-2.5 text-red-400 hover:text-red-300 hover:bg-red-500/5 text-sm flex items-center gap-3 transition-colors"
                    onClick={handleLogout}
                  >
                    <i className="ti ti-logout text-base" />
                    Çıkış Yap
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* ── Giriş yapılmamış — Giriş / Kayıt butonları ── */
          <>
            <Link
              to="/login"
              className="text-dark-200 hover:text-white text-sm font-medium px-4 py-2.5 rounded-xl hover:bg-dark-800/40 transition-colors"
            >
              Giriş yap
            </Link>
            <Link
              to="/login"
              className="bg-brand hover:bg-brand-hover text-white text-sm font-medium px-4.5 py-2.5 rounded-xl transition-all shadow-lg shadow-brand/10 hover:shadow-brand/20 active:scale-[0.98]"
            >
              Kayıt ol
            </Link>
          </>
        )}
      </div>

    </nav>
  )
}
