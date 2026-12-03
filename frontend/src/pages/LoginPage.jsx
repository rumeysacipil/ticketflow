import { useState } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

/**
 * Login & Register sayfası.
 * Tek sayfa üzerinde tab ile giriş/kayıt formları arasında geçiş yapılır.
 * Tasarım: koyu tema, glassmorphism kart, brand indigo vurgular.
 */
export default function LoginPage() {
  const [activeTab, setActiveTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const { login, register } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const resetForm = () => {
    setEmail('')
    setPassword('')
    setFullName('')
    setError('')
  }

  const switchTab = (tab) => {
    setActiveTab(tab)
    resetForm()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (activeTab === 'login') {
        await login(email, password)
      } else {
        if (!fullName.trim()) {
          setError('Ad soyad alanı boş bırakılamaz.')
          setLoading(false)
          return
        }
        if (password.length < 6) {
          setError('Şifre en az 6 karakter olmalıdır.')
          setLoading(false)
          return
        }
        await register(email, password, fullName)
      }
      
      const redirectUrl = location.state?.from || '/'
      navigate(redirectUrl)
    } catch (err) {
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        (activeTab === 'login'
          ? 'Giriş başarısız. Email veya şifrenizi kontrol edin.'
          : 'Kayıt başarısız. Lütfen bilgilerinizi kontrol edin.')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center px-4 py-12 relative overflow-hidden">

      {/* ───── Dekoratif arka plan efektleri ───── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Üst sol — brand glow */}
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] bg-brand/10 rounded-full blur-[120px]" />
        {/* Alt sağ — ikinci glow */}
        <div className="absolute -bottom-40 -right-40 w-[400px] h-[400px] bg-brand-light/8 rounded-full blur-[100px]" />
        {/* Grid pattern overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(#e0e0e0 1px, transparent 1px), linear-gradient(90deg, #e0e0e0 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }}
        />
      </div>

      {/* ───── Ana kart ───── */}
      <div className="relative w-full max-w-md">

        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2 mb-8 group">
          <div className="w-10 h-10 bg-brand/15 border border-brand/30 rounded-xl flex items-center justify-center group-hover:bg-brand/25 transition-colors">
            <i className="ti ti-ticket text-brand text-lg" />
          </div>
          <span className="text-white text-xl font-medium">
            Ticket<span className="text-brand">Flow</span>
          </span>
        </Link>

        {/* Glassmorphism kart */}
        <div className="bg-dark-800/70 backdrop-blur-xl border border-dark-600 rounded-2xl p-8 shadow-2xl shadow-black/40">

          {/* Tab başlıkları */}
          <div className="flex bg-dark-700/60 rounded-xl p-1 mb-7">
            <button
              id="tab-login"
              onClick={() => switchTab('login')}
              className={`flex-1 text-sm font-medium py-2.5 rounded-lg transition-all duration-200 ${
                activeTab === 'login'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-dark-300 hover:text-dark-100'
              }`}
            >
              Giriş Yap
            </button>
            <button
              id="tab-register"
              onClick={() => switchTab('register')}
              className={`flex-1 text-sm font-medium py-2.5 rounded-lg transition-all duration-200 ${
                activeTab === 'register'
                  ? 'bg-brand text-white shadow-lg shadow-brand/25'
                  : 'text-dark-300 hover:text-dark-100'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {/* Hata mesajı */}
          {error && (
            <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/25 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 animate-shake">
              <i className="ti ti-alert-circle text-base mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Ad Soyad — sadece kayıt modunda */}
            {activeTab === 'register' && (
              <div className="space-y-1.5">
                <label htmlFor="input-fullname" className="text-dark-200 text-sm font-medium block">
                  Ad Soyad
                </label>
                <div className="relative group">
                  <i className="ti ti-user absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-300 text-base group-focus-within:text-brand transition-colors" />
                  <input
                    id="input-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Adınız Soyadınız"
                    className="w-full bg-dark-700/50 border border-dark-500 focus:border-brand/60 focus:ring-2 focus:ring-brand/15 text-white text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all placeholder-dark-400"
                    required
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="input-email" className="text-dark-200 text-sm font-medium block">
                E-posta
              </label>
              <div className="relative group">
                <i className="ti ti-mail absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-300 text-base group-focus-within:text-brand transition-colors" />
                <input
                  id="input-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@email.com"
                  className="w-full bg-dark-700/50 border border-dark-500 focus:border-brand/60 focus:ring-2 focus:ring-brand/15 text-white text-sm rounded-xl pl-10 pr-4 py-3 outline-none transition-all placeholder-dark-400"
                  required
                />
              </div>
            </div>

            {/* Şifre */}
            <div className="space-y-1.5">
              <label htmlFor="input-password" className="text-dark-200 text-sm font-medium block">
                Şifre
              </label>
              <div className="relative group">
                <i className="ti ti-lock absolute left-3.5 top-1/2 -translate-y-1/2 text-dark-300 text-base group-focus-within:text-brand transition-colors" />
                <input
                  id="input-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={activeTab === 'register' ? 'En az 6 karakter' : '••••••••'}
                  className="w-full bg-dark-700/50 border border-dark-500 focus:border-brand/60 focus:ring-2 focus:ring-brand/15 text-white text-sm rounded-xl pl-10 pr-12 py-3 outline-none transition-all placeholder-dark-400"
                  required
                  minLength={activeTab === 'register' ? 6 : undefined}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-dark-300 hover:text-dark-100 transition-colors"
                  tabIndex={-1}
                >
                  <i className={`ti ${showPassword ? 'ti-eye-off' : 'ti-eye'} text-base`} />
                </button>
              </div>
              {activeTab === 'register' && (
                <p className="text-dark-400 text-xs mt-1">Şifreniz en az 6 karakter olmalıdır.</p>
              )}
            </div>

            {/* Submit butonu */}
            <button
              id="btn-submit-auth"
              type="submit"
              disabled={loading}
              className="w-full bg-brand hover:bg-brand-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm py-3 rounded-xl transition-all duration-200 mt-2 flex items-center justify-center gap-2 shadow-lg shadow-brand/20 hover:shadow-brand/30 active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>{activeTab === 'login' ? 'Giriş yapılıyor...' : 'Kayıt oluşturuluyor...'}</span>
                </>
              ) : (
                <>
                  <i className={`ti ${activeTab === 'login' ? 'ti-login' : 'ti-user-plus'} text-base`} />
                  <span>{activeTab === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}</span>
                </>
              )}
            </button>
          </form>

          {/* Alt bölüm — ayırıcı ve alternatif aksiyon */}
          <div className="mt-6 pt-6 border-t border-dark-600">
            <p className="text-dark-300 text-sm text-center">
              {activeTab === 'login' ? (
                <>
                  Hesabınız yok mu?{' '}
                  <button
                    onClick={() => switchTab('register')}
                    className="text-brand hover:text-brand-light font-medium transition-colors"
                  >
                    Kayıt olun
                  </button>
                </>
              ) : (
                <>
                  Zaten hesabınız var mı?{' '}
                  <button
                    onClick={() => switchTab('login')}
                    className="text-brand hover:text-brand-light font-medium transition-colors"
                  >
                    Giriş yapın
                  </button>
                </>
              )}
            </p>
          </div>
        </div>

        {/* Alt bilgi */}
        <p className="text-dark-400 text-xs text-center mt-6">
          Giriş yaparak{' '}
          <span className="text-dark-300 hover:text-dark-200 cursor-pointer transition-colors">
            Kullanım Koşulları
          </span>
          {' '}ve{' '}
          <span className="text-dark-300 hover:text-dark-200 cursor-pointer transition-colors">
            Gizlilik Politikası
          </span>
          'nı kabul etmiş olursunuz.
        </p>
      </div>
    </div>
  )
}
