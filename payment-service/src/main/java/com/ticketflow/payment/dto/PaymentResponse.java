package com.ticketflow.payment.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class PaymentResponse {
    private String paymentId;
    private String bookingId;
    private String status;
    private LocalDateTime createdAt;
}
