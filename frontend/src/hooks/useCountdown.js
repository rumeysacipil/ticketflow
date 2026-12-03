import { useEffect, useState } from 'react'

/**
 * Geri sayım hook'u — koltuk kilidinin (Redis TTL) kalan süresini gösterir.
 *
 * Önemli: Bu sadece GÖRSEL bir sayaç. Gerçek kilit süresi Redis'te tutuluyor.
 * Süre dolunca backend zaten koltuğu otomatik serbest bırakır (Redis TTL sayesinde).
 * Bu hook sadece kullanıcıya "ne kadar vaktin kaldı" göstermek için var.
 *
 * @param {number} minutes - başlangıç dakikası (örn: 10)
 * @param {function} onExpire - süre bitince çağrılır
 */
export function useCountdown(minutes, onExpire) {
  const [secondsLeft, setSecondsLeft] = useState(minutes * 60)

  useEffect(() => {
    if (secondsLeft <= 0) {
      onExpire?.()
      return
    }

    const interval = setInterval(() => {
      setSecondsLeft(prev => prev - 1)
    }, 1000)

    return () => clearInterval(interval)
  }, [secondsLeft, onExpire])

  const mins = Math.floor(secondsLeft / 60)
  const secs = secondsLeft % 60

  return {
    secondsLeft,
    formatted: `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
    isExpired: secondsLeft <= 0
  }
}
