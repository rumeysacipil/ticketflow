package com.ticketflow.booking.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Booking event'lerini Kafka'ya gönderir.
 *
 * Topics:
 *   booking-created   → payment-service ödeme işlemini başlatır
 *   booking-cancelled → notification-service iptal maili gönderir
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class BookingEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public void sendBookingCreated(String bookingJson) {
        kafkaTemplate.send("booking-created", bookingJson);
        log.info("BookingCreated event gönderildi");
    }

    public void sendBookingCancelled(String bookingJson) {
        kafkaTemplate.send("booking-cancelled", bookingJson);
        log.info("BookingCancelled event gönderildi");
    }
}
