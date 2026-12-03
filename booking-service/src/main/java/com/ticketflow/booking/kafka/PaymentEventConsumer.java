package com.ticketflow.booking.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketflow.booking.model.Booking;
import com.ticketflow.booking.model.Seat;
import com.ticketflow.booking.repository.BookingRepository;
import com.ticketflow.booking.repository.SeatRepository;
import com.ticketflow.booking.service.SeatLockService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

/**
 * payment-service'den gelen event'leri dinler.
 *
 * payment-completed geldiğinde:
 *   1. Booking → CONFIRMED
 *   2. Seat    → SOLD (PostgreSQL'e yazılır)
 *   3. Redis kilidi kaldırılır (artık DB'de SOLD, Redis'e gerek yok)
 *
 * payment-failed geldiğinde:
 *   1. Booking → CANCELLED
 *   2. Redis kilidi kaldırılır (koltuk tekrar müsait olsun)
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventConsumer {

    private final BookingRepository bookingRepository;
    private final SeatRepository seatRepository;
    private final SeatLockService seatLockService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "payment-completed", groupId = "booking-group")
    public void handlePaymentCompleted(String message) {
        log.info("PaymentCompleted alındı: {}", message);
        try {
            var node = objectMapper.readTree(message);
            String bookingId = node.get("bookingId").asText();

            bookingRepository.findById(bookingId).ifPresent(booking -> {
                // Booking'i onayla
                booking.setStatus(Booking.BookingStatus.CONFIRMED);
                bookingRepository.save(booking);

                // Koltuğu SOLD yap
                seatRepository.findByEventIdAndSeatCode(booking.getEventId(), booking.getSeatCode())
                        .ifPresent(seat -> {
                            seat.setStatus(Seat.SeatStatus.SOLD);
                            seatRepository.save(seat);
                        });

                // Redis kilidini kaldır
                seatLockService.releaseSeat(booking.getEventId(), booking.getSeatCode());
                log.info("Booking onaylandı, koltuk SOLD: {}", bookingId);
            });
        } catch (Exception e) {
            log.error("PaymentCompleted işlenemedi", e);
        }
    }

    @KafkaListener(topics = "payment-failed", groupId = "booking-group")
    public void handlePaymentFailed(String message) {
        log.info("PaymentFailed alındı: {}", message);
        try {
            var node = objectMapper.readTree(message);
            String bookingId = node.get("bookingId").asText();

            bookingRepository.findById(bookingId).ifPresent(booking -> {
                booking.setStatus(Booking.BookingStatus.CANCELLED);
                bookingRepository.save(booking);
                // Redis kilidini kaldır → koltuk tekrar AVAILABLE olur
                seatLockService.releaseSeat(booking.getEventId(), booking.getSeatCode());
                log.info("Booking iptal, koltuk serbest: {}", bookingId);
            });
        } catch (Exception e) {
            log.error("PaymentFailed işlenemedi", e);
        }
    }
}
