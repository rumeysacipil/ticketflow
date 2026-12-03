package com.ticketflow.payment.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketflow.payment.dto.*;
import com.ticketflow.payment.kafka.PaymentEventProducer;
import com.ticketflow.payment.model.Payment;
import com.ticketflow.payment.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentEventProducer eventProducer;
    private final ObjectMapper objectMapper;

    public PaymentResponse processPayment(PaymentRequest request) {
        Payment payment = Payment.builder()
                .id(UUID.randomUUID().toString())
                .bookingId(request.getBookingId())
                .userId(request.getUserId())
                .amount(request.getAmount())
                .status(Payment.PaymentStatus.COMPLETED)
                .createdAt(LocalDateTime.now())
                .build();

        paymentRepository.save(payment);

        // Kafka event'ine mail + etkinlik bilgilerini ekle
        PaymentEventDto eventDto = PaymentEventDto.builder()
                .paymentId(payment.getId())
                .bookingId(payment.getBookingId())
                .userId(payment.getUserId())
                .userEmail(request.getUserEmail())
                .eventName(request.getEventName())
                .eventDate(request.getEventDate())
                .seatCode(request.getSeatCode())
                .amount(payment.getAmount())
                .status("COMPLETED")
                .createdAt(payment.getCreatedAt())
                .build();

        try {
            eventProducer.sendPaymentCompleted(objectMapper.writeValueAsString(eventDto));
        } catch (Exception e) {
            log.error("Event gönderilemedi", e);
            throw new RuntimeException("Ödeme kaydedildi fakat bildirim gönderilemedi");
        }

        return PaymentResponse.builder()
                .paymentId(payment.getId())
                .bookingId(payment.getBookingId())
                .status("COMPLETED")
                .createdAt(payment.getCreatedAt())
                .build();
    }
}
