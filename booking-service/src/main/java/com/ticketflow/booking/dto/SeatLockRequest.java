package com.ticketflow.booking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SeatLockRequest {

    @NotBlank
    private String eventId;

    @NotBlank
    private String seatCode;

    @NotBlank
    private String userId;
}
