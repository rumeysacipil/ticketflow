# TicketFlow Frontend

## Kurulum

```bash
cd frontend
npm install
npm run dev
```

Tarayıcıda http://localhost:3000 açılır.

## Önemli Not — Backend Bağlantısı

vite.config.js içinde proxy ayarları var:
- /api/auth, /api/users     → user-service (8081)
- /api/events, /api/bookings → booking-service (8082)
- /api/payments              → payment-service (8083)

Yani frontend'den `/api/events` çağırınca otomatik olarak
`localhost:8082/api/events`'e gider. CORS sorunu yaşamazsın.

Backend servisleri (docker-compose + 4 Spring Boot servisi)
çalışmıyorsa "Etkinlikler yüklenemedi" hatası görürsün — normal.

## Tasarım Sistemi

Renkler tailwind.config.js'de tanımlı:
- brand: #6366f1 (indigo) — ana aksiyon rengi
- dark-900: sayfa arka planı
- dark-800: kart arka planı
- dark-700: input/buton arka planı
- dark-100: ana metin rengi (kırık beyaz)

İkonlar: Tabler Icons (index.html'de CDN ile yüklü, ti-* class'ları)
