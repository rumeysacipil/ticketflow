package com.ticketflow.booking.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class BookingResponse {
    private String bookingId;
    private String eventId;
    private String seatCode;
    private String status;
    private LocalDateTime createdAt;
}
