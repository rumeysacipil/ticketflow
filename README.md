# 🎟️ TicketFlow — Etkinlik Biletleme & Koltuk Rezervasyon Platformu

**TicketFlow**, yüksek trafik ve eşzamanlı istek (high-concurrency) ortamlarına dayanıklı, **Mikroservis Mimarisi (Microservices Architecture)** ile geliştirilmiş modern bir etkinlik biletleme ve rezervasyon platformudur.

---

## 📌 Proje Ne İşe Yarar? (Problem ve Çözüm)

Konser veya maç biletleri satışa çıktığında aynı saniyede binlerce kullanıcının aynı koltuğu seçmeye çalışması monolitik sistemlerde veritabanı kilitlenmelerine ve **çifte satış (double-booking / race condition)** hatalarına yol açar.

**TicketFlow bu problemi şu şekilde çözer:**
- **Redis Dağıtık Kilit (Distributed Lock):** Kullanıcı bir koltuğu seçtiğinde Redis üzerinde atomik `SET key value NX EX` komutu çalıştırılır. İlk tıklayan kullanıcı koltuğu 10 dakika boyunca rezerve eder, diğer 999 kullanıcının isteği anında reddedilir ve veritabanı yorulmaz.
- **Apache Kafka ile Olay Güdümlü Mimari (Event-Driven Architecture):** Rezervasyon, ödeme ve bilet maili gönderimi gibi operasyonlar birbirini bloklamaz. Servisler arası iletişim asenkron Kafka topic'leri üzerinden sağlanır.
- **Mikroservis İzolasyonu:** Her servis bağımsız çalışır ve PostgreSQL üzerinde kendi şemasına (`user_service`, `booking_service`, `payment_service`) sahiptir.

---

## 🛠️ Kullanılan Teknolojiler (Tech Stack)

### Backend (Mikroservisler)
- **Java 21 (LTS)**
- **Spring Boot 3.2.0**
  - Spring Web, Spring Data JPA, Spring Security, Spring Mail, Spring Kafka, Spring Data Redis
- **PostgreSQL 16:** Kalıcı veri saklama (Ayrı Schema Mimarisi)
- **Redis 7 (Alpine):** Koltuk kilitleri (10 dk TTL) ve şifre sıfırlama kodları (OTP)
- **Apache Kafka 7.5.0 & Confluent Zookeeper:** Asenkron olay akışı
- **Flyway:** Veritabanı şema sürüm yönetimi ve otomatik migration
- **JWT (jjwt 0.11.5) & Refresh Token:** Güvenli oturum yönetimi
- **Lombok & Jackson JSR-310**

### Frontend (Kullanıcı Arayüzü)
- **React 18 & Vite 5**
- **Tailwind CSS 3.3:** Modern Dark Theme tasarımı
- **React Router DOM v6:** İstemci tarafı yönlendirme
- **Axios:** Request & Response Interceptors (otomatik JWT ekleme & 401 anında otomatik refresh token akışı)
- **Vite Reverse Proxy:** Geliştirme ortamında CORS sorunsuz yerel servis yönlendirmesi
- **Tabler Icons:** Modern SVG web ikonları

---

## 🏗️ Mimari

```mermaid
flowchart LR
    UI["React + Vite<br/>:3000"]

    UI -->|"/api/auth, /api/users"| US["user-service<br/>:8081"]
    UI -->|"/api/events, /api/bookings"| BS["booking-service<br/>:8082"]
    UI -->|"/api/payments"| PS["payment-service<br/>:8083"]

    US --> PG[("PostgreSQL :5433<br/>ayrı şemalar")]
    BS --> PG
    PS --> PG

    US -->|"OTP / refresh token"| RD[("Redis :6379")]
    BS -->|"koltuk kilidi SETNX, 10 dk TTL"| RD

    BS -->|"booking-created"| KF{{"Apache Kafka :9092"}}
    PS -->|"payment-completed"| KF
    KF --> NS["notification-service<br/>:8084"]
    NS --> SMTP["Gmail SMTP :587"]
```

### Koltuk kilitleme akışı (double-booking önleme)

```mermaid
sequenceDiagram
    participant A as Kullanıcı A
    participant B as Kullanıcı B
    participant BS as booking-service
    participant R as Redis

    A->>BS: Koltuk 12A seç
    BS->>R: SET seat:12A userA NX EX 600
    R-->>BS: OK (kilit alındı)
    BS-->>A: Koltuk 10 dk rezerve

    B->>BS: Aynı anda koltuk 12A seç
    BS->>R: SET seat:12A userB NX EX 600
    R-->>BS: nil (kilit zaten var)
    BS-->>B: Koltuk dolu — veritabanına hiç gidilmedi
```

## 📋 Servis Portları

| Servis Adı | Port | Veritabanı / Altyapı | Sorumluluk |
| :--- | :--- | :--- | :--- |
| **Frontend** | `3000` | Vite Proxy | Kullanıcı arayüzü, interaktif koltuk haritası, biletlerim sayfası |
| **user-service** | `8081` | PostgreSQL, Redis, Mail | Kayıt, Giriş, JWT, Refresh Token rotasyonu, Şifre sıfırlama OTP |
| **booking-service** | `8082` | PostgreSQL, Redis, Kafka | Etkinlikler, Koltuk kilitleme (SETNX), Rezervasyon oluşturma, Admin API |
| **payment-service** | `8083` | PostgreSQL, Kafka | Ödeme işlemi ve `payment-completed` event fırlatma |
| **notification-service** | `8084` | Kafka, Gmail SMTP | Kafka olayını dinleyip kullanıcıya bilet onay maili gönderme |
| **PostgreSQL** | `5433` | Docker | Kalıcı veriler |
| **Redis** | `6379` | Docker | Dağıtık kilit ve OTP önbelleği |
| **Kafka & Zookeeper** | `9092` / `2181`| Docker | Servisler arası asenkron olay iletimi |

---

## 🚀 Kurulum ve Çalıştırma

### 1. Altyapıyı Başlatma (Docker)
Proje kök klasöründe:
```bash
docker-compose up -d
```
*Bu komut PostgreSQL, Redis, Zookeeper ve Kafka konteynerlerini ayağa kaldırır.*

### 1.1. Ortam Değişkenleri
`user-service` ve `notification-service` mail göndermek için aşağıdaki değişkenlere ihtiyaç duyar (`.env.example` dosyasına bakın):

| Değişken | Açıklama |
| :--- | :--- |
| `MAIL_USERNAME` | Gmail adresi |
| `MAIL_PASSWORD` | Gmail **uygulama şifresi** (hesap şifresi değil) |
| `JWT_SECRET` | En az 32 karakterlik gizli anahtar |

Bu değerleri IDE'nizde *Run Configuration → Environment variables* kısmına girin.

### 2. Backend Servislerini Başlatma
Aşağıdaki 4 servisi ayrı ayrı çalıştırın:
- `user-service`
- `booking-service`
- `payment-service`
- `notification-service`

*(Her servis ilk çalıştığında Flyway ile gerekli tabloları ve örnek etkinlikleri otomatik oluşturur.)*

### 3. Frontend'i Başlatma
`frontend` klasöründe:
```bash
npm install
npm run dev
```
Tarayıcınızdan **`http://localhost:3000`** adresine gidin.
