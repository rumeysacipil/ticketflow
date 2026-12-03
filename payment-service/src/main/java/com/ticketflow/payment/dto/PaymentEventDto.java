package com.ticketflow.payment.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Kafka'ya gönderilen payment-completed / payment-failed event payload'ı.
 * DB'ye kaydedilmez; yalnızca servisler arası iletişim için kullanılır.
 */
@Data
@Builder
public class PaymentEventDto {
    private String paymentId;
    private String bookingId;
    private String userId;
    private String userEmail;   // mail adresi
    private String eventName;   // etkinlik adı
    private String eventDate;   // etkinlik tarihi
    private String seatCode;    // koltuk kodu
    private BigDecimal amount;
    private String status;
    private LocalDateTime createdAt;
}
