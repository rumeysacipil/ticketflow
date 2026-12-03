package com.ticketflow.payment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class PaymentRequest {

    @NotBlank
    private String bookingId;

    @NotBlank
    private String userId;

    /** Kullanıcının mail adresi — notification-service mail gönderir */
    private String userEmail;

    /** Etkinlik adı — mail içeriğinde gösterilir */
    private String eventName;

    /** Etkinlik tarihi (string) — mail içeriğinde gösterilir */
    private String eventDate;

    /** Koltuk kodu — mail içeriğinde gösterilir */
    private String seatCode;

    @NotNull
    @Positive
    private BigDecimal amount;
}
