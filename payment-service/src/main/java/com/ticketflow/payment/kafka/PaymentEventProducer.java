package com.ticketflow.payment.kafka;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

/**
 * Ödeme sonuçlarını Kafka'ya yayınlar.
 *
 * Bu event'leri kim dinler?
 *   booking-group    → koltuğu SOLD yapar, Redis kilidini kaldırır
 *   notification-group → kullanıcıya mail gönderir
 *
 * payment-service bu servisleri tanımıyor.
 * Sadece topic'e event atıyor. Bu loose coupling'in özü.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class PaymentEventProducer {

    private final KafkaTemplate<String, String> kafkaTemplate;

    public void sendPaymentCompleted(String paymentJson) {
        kafkaTemplate.send("payment-completed", paymentJson);
        log.info("PaymentCompleted event gönderildi");
    }

    public void sendPaymentFailed(String paymentJson) {
        kafkaTemplate.send("payment-failed", paymentJson);
        log.info("PaymentFailed event gönderildi");
    }
}
