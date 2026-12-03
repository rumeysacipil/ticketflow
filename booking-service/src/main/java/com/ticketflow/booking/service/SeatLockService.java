package com.ticketflow.booking.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import java.time.Duration;

/**
 * Redis ile koltuk kilitleme servisi.
 *
 * ─────────────────────────────────────────────────────
 * NEDEN REDIS?
 * ─────────────────────────────────────────────────────
 * 1000 kullanıcı aynı anda A1 koltuğuna bassın.
 * PostgreSQL'e 1000 UPDATE isteği gitseydi race condition olurdu:
 * aynı koltuk birden fazla kişiye verilebilirdi.
 *
 * Redis'te SET key value NX EX saniye komutu atomik çalışır.
 * NX = "sadece key yoksa yaz"
 * EX = "TTL saniye sonra otomatik sil"
 *
 * 1000 istek gelir → sadece 1 tanesi "kilit aldım" der → diğer 999 reddedilir.
 * Veritabanına 1 istek gider.
 * ─────────────────────────────────────────────────────
 *
 * Redis key formatı: seat:{eventId}:{seatCode}
 * Örn: seat:event-1:A1
 * Value: userId (kimin kilitlediğini bilmek için)
 */
@Service
@RequiredArgsConstructor
public class SeatLockService {

    private final StringRedisTemplate redisTemplate;

    @Value("${seat.lock.ttl-minutes}")
    private long ttlMinutes;

    private String buildKey(String eventId, String seatCode) {
        return "seat:" + eventId + ":" + seatCode;
    }

    /**
     * Koltuğu kilitle.
     * @return true → kilit başarılı, false → zaten kilitli
     */
    public boolean lockSeat(String eventId, String seatCode, String userId) {
        String key = buildKey(eventId, seatCode);
        Boolean acquired = redisTemplate.opsForValue()
                .setIfAbsent(key, userId, Duration.ofMinutes(ttlMinutes));
        return Boolean.TRUE.equals(acquired);
    }

    /**
     * Kilidi kaldır (ödeme başarısız veya iptal).
     */
    public void releaseSeat(String eventId, String seatCode) {
        redisTemplate.delete(buildKey(eventId, seatCode));
    }

    /**
     * Koltuk şu an kilitli mi?
     */
    public boolean isLocked(String eventId, String seatCode) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(buildKey(eventId, seatCode)));
    }

    /**
     * Koltuğu kim kilitledi?
     */
    public String getLockOwner(String eventId, String seatCode) {
        return redisTemplate.opsForValue().get(buildKey(eventId, seatCode));
    }
}
