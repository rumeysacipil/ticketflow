package com.ticketflow.booking.dto;

import lombok.*;
import java.math.BigDecimal;

/**
 * Yeni etkinlik oluşturma isteği.
 * POST /api/admin/events body'si olarak kullanılır.
 */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateEventRequest {
    private String name;
    private String venue;
    private String city;
    private String category;       // Konser, Tiyatro, Stand-Up, Bale, Spor
    private String eventDate;      // "2026-09-15 21:00:00"
    private BigDecimal price;
    private String imageUrl;
    private int seatRows;          // Kaç sıra koltuk (örn. 3 → A, B, C)
    private int seatsPerRow;       // Her sırada kaç koltuk (örn. 5)
}
