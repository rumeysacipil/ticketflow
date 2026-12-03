package com.ticketflow.booking.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CreateBookingRequest {

    @NotBlank
    private String userId;

    @NotBlank
    private String eventId;

    @NotBlank
    private String seatCode;
}
