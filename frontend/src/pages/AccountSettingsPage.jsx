import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { forgotPassword, resetPassword } from '../services/api'

export default function AccountSettingsPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // Kullanıcı bilgileri state'leri (Mock veri tabanıyla senkronize çalışır veya yerelde durur)
  const [fullName, setFullName] = useState(user?.fullName || '')
  const [email] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [saving, setSaving] = useState(false)

  // Şifremi unuttum akışı state'leri
  const [showForgotFlow, setShowForgotFlow] = useState(false)
  const [forgotStep, setForgotStep] = useState(1) // 1: Send Mail, 2: Enter Code & New Password
  const [enteredCode, setEnteredCode] = useState('')

  if (!user) {
    navigate('/login')
    return null
  }

  const handleUpdateProfile = (e) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')

    // Profil güncelleme simülasyonu
    setTimeout(() => {
      const updatedUser = { ...user, fullName }
      localStorage.setItem('user', JSON.stringify(updatedUser))
      setSuccessMsg('Profil bilgileriniz başarıyla güncellendi.')
      setSaving(false)
    }, 800)
  }

  const handleSendResetEmail = async (e) => {
    e.preventDefault()
    setSaving(true)
    setErrorMsg('')
    setSuccessMsg('')
    try {
      await forgotPassword(email)
      setSuccessMsg(`Doğrulama kodu ${email} adresine gönderildi. Lütfen e-postanızı kontrol edin.`)
      setForgotStep(2)
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.response?.data?.message || 'Kod gönderilemedi. Lütfen tekrar deneyin.')
    } finally {
      setSaving(false)
    }
  }

  const handleResetPasswordWithCode = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')
    setSaving(true)
    try {
      await resetPassword(email, enteredCode, newPassword)
      setSuccessMsg('Şifreniz başarıyla sıfırlandı ve güncellendi.')
      setNewPassword('')
      setEnteredCode('')
      setForgotStep(1)
      setShowForgotFlow(false)
    } catch (err) {
      setErrorMsg(err.response?.data?.error || err.response?.data?.message || 'Şifre sıfırlanamadı. Kodu kontrol edin.')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!currentPassword || !newPassword) {
      setErrorMsg('Lütfen tüm şifre alanlarını doldurun.')
      return
    }

    if (newPassword.length < 6) {
      setErrorMsg('Yeni şifre en az 6 karakter olmalıdır.')
      return
    }

    setSaving(true)
    // Şifre değiştirme simülasyonu
    setTimeout(() => {
      setSuccessMsg('Şifreniz başarıyla değiştirildi.')
      setCurrentPassword('')
      setNewPassword('')
      setSaving(false)
    }, 800)
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <div className="border-b border-dark-600 pb-5 mb-8">
        <h1 className="text-white text-2xl font-bold tracking-tight">Hesap Ayarları</h1>
        <p className="text-dark-300 text-sm mt-1">Profil bilgilerinizi ve güvenlik tercihlerinizi yönetin.</p>
      </div>

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <i className="ti ti-circle-check text-lg" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
          <i className="ti ti-alert-triangle text-lg" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Sol Sütun: Profil Bilgileri */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-dark-800/40 border border-dark-600 rounded-2xl p-6">
            <h2 className="text-white text-base font-semibold mb-4 flex items-center gap-2">
              <i className="ti ti-user text-brand" /> Profil Düzenle
            </h2>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-dark-200 text-xs font-semibold uppercase tracking-wider block">Ad Soyad</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-dark-700/50 border border-dark-500 text-white text-sm rounded-xl px-4 py-3 focus:border-brand/60 focus:ring-1 focus:ring-brand outline-none transition-all"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-dark-300 text-xs font-semibold uppercase tracking-wider block">E-posta (Değiştirilemez)</label>
                <input 
                  type="email" 
                  value={email}
                  disabled
                  className="w-full bg-dark-800 border border-dark-600 text-dark-400 text-sm rounded-xl px-4 py-3 outline-none cursor-not-allowed"
                />
              </div>
              <button 
                type="submit"
                disabled={saving}
                className="w-full md:w-auto bg-brand hover:bg-brand-hover text-white text-xs font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-brand/10 hover:shadow-brand/20 disabled:opacity-50"
              >
                {saving ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
              </button>
            </form>
          </div>
        </div>

        {/* Sağ Sütun: Güvenlik / Şifremi Unuttum ile Kurtarma */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-dark-800/40 border border-dark-600 rounded-2xl p-6">
            <h2 className="text-white text-base font-semibold mb-4 flex items-center gap-2">
              <i className="ti ti-lock text-brand" /> Şifre Güncelleme (Şifremi Unuttum)
            </h2>

            {forgotStep === 1 ? (
              /* Adım 1: E-posta Gönderme */
              <form onSubmit={handleSendResetEmail} className="space-y-4">
                <p className="text-xs text-dark-300">
                  Şifrenizi sıfırlamak için kayıtlı e-posta adresinize 6 haneli doğrulama kodu gönderilecektir.
                </p>
                <div className="space-y-1.5">
                  <label className="text-dark-200 text-xs font-semibold uppercase tracking-wider block">Kayıtlı E-posta</label>
                  <input 
                    type="email" 
                    value={email}
                    disabled
                    className="w-full bg-dark-800 border border-dark-600 text-dark-400 text-sm rounded-xl px-4 py-3 outline-none cursor-not-allowed"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={saving}
                  className="w-full bg-brand hover:bg-brand-hover text-white text-xs font-semibold px-4 py-3 rounded-xl transition-all shadow-lg shadow-brand/10 disabled:opacity-50"
                >
                  {saving ? 'Kod Gönderiliyor...' : 'Doğrulama Kodu Gönder'}
                </button>
              </form>
            ) : (
              /* Adım 2: Kodu Doğrulama ve Yeni Şifre Tanımlama */
              <form onSubmit={handleResetPasswordWithCode} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-dark-200 text-xs font-semibold uppercase tracking-wider block">Sıfırlama Kodu</label>
                  <input 
                    type="text" 
                    maxLength={6}
                    value={enteredCode}
                    onChange={(e) => setEnteredCode(e.target.value)}
                    placeholder="6 Haneli Kod"
                    className="w-full bg-dark-700/50 border border-dark-500 text-white text-sm rounded-xl px-4 py-3 focus:border-brand/60 focus:ring-1 focus:ring-brand outline-none transition-all text-center tracking-widest font-bold"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-dark-200 text-xs font-semibold uppercase tracking-wider block">Yeni Şifre</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="En az 6 karakter"
                    className="w-full bg-dark-700/50 border border-dark-500 text-white text-sm rounded-xl px-4 py-3 focus:border-brand/60 focus:ring-1 focus:ring-brand outline-none transition-all"
                    required
                  />
                </div>
                <div className="flex gap-2">
                  <button 
                    type="button"
                    onClick={() => {
                      setForgotStep(1)
                      setErrorMsg('')
                      setSuccessMsg('')
                    }}
                    className="w-1/3 bg-dark-700 hover:bg-dark-600 border border-dark-500 text-white text-xs font-semibold py-3 rounded-xl transition-colors"
                  >
                    Geri Git
                  </button>
                  <button 
                    type="submit"
                    disabled={saving}
                    className="w-2/3 bg-green-600 hover:bg-green-500 text-white text-xs font-semibold py-3 rounded-xl transition-colors"
                  >
                    {saving ? 'Şifre Sıfırlanıyor...' : 'Şifreyi Güncelle'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
