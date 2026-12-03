package com.ticketflow.booking.dto;

import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
public class EventResponse {
    private String id;
    private String name;
    private String venue;
    private String city;
    private String category;
    private LocalDateTime eventDate;
    private BigDecimal price;
    private String imageUrl;
    private int availableSeatCount;  // Müsait koltuk sayısı
}
