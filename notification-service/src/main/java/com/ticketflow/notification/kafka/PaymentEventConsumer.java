package com.ticketflow.notification.kafka;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketflow.notification.service.MailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventConsumer {

    private final MailService mailService;
    private final ObjectMapper objectMapper;

    @KafkaListener(topics = "payment-completed", groupId = "notification-group")
    public void handlePaymentCompleted(String message) {
        log.info("PaymentCompleted alındı");
        try {
            var node = objectMapper.readTree(message);

            String userEmail = node.path("userEmail").asText("");
            String bookingId = node.path("bookingId").asText("");
            String seatCode  = node.path("seatCode").asText("");
            String eventName = node.path("eventName").asText("Etkinlik");
            String eventDate = node.path("eventDate").asText("");

            if (userEmail.isBlank()) {
                log.warn("userEmail boş — mail gönderilemedi. bookingId={}", bookingId);
                return;
            }

            mailService.sendTicketConfirmation(userEmail, bookingId, seatCode, eventName, eventDate);
        } catch (Exception e) {
            log.error("PaymentCompleted işlenemedi", e);
        }
    }

    @KafkaListener(topics = "payment-failed", groupId = "notification-group")
    public void handlePaymentFailed(String message) {
        log.info("PaymentFailed alındı");
        try {
            var node = objectMapper.readTree(message);
            String userEmail = node.path("userEmail").asText("");
            if (!userEmail.isBlank()) {
                mailService.sendPaymentFailedMail(userEmail);
            }
        } catch (Exception e) {
            log.error("PaymentFailed işlenemedi", e);
        }
    }
}
