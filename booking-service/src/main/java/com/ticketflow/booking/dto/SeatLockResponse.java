package com.ticketflow.booking.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class SeatLockResponse {
    private boolean success;
    private String message;
    private String seatCode;
    private int lockDurationMinutes;  // Kilit kaç dakika geçerli
}
