-- Etkinlikler tablosu
CREATE TABLE events (
    id          VARCHAR(36) PRIMARY KEY,
    name        VARCHAR(255) NOT NULL,
    venue       VARCHAR(255),
    city        VARCHAR(100),
    category    VARCHAR(50),
    event_date  TIMESTAMP,
    price       DECIMAL(10,2),
    image_url   VARCHAR(500),
    created_at  TIMESTAMP DEFAULT NOW()
);

-- Koltuklar tablosu
CREATE TABLE seats (
    id          BIGSERIAL PRIMARY KEY,
    event_id    VARCHAR(36) NOT NULL REFERENCES events(id),
    seat_code   VARCHAR(10) NOT NULL,   -- örn: A1, B3
    row_name    VARCHAR(5),             -- örn: A, B, C
    seat_number INT,                    -- örn: 1, 2, 3
    status      VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    UNIQUE(event_id, seat_code)
);

-- Rezervasyonlar tablosu
CREATE TABLE bookings (
    id          VARCHAR(36) PRIMARY KEY,
    user_id     VARCHAR(255) NOT NULL,
    event_id    VARCHAR(36) NOT NULL,
    seat_code   VARCHAR(10) NOT NULL,
    status      VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at  TIMESTAMP DEFAULT NOW()
);
