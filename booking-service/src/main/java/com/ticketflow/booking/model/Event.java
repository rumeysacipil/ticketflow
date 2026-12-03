package com.ticketflow.booking.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "events")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Event {

    @Id
    private String id;

    private String name;
    private String venue;       // Mekan adı
    private String city;
    private String category;    // Konser, Tiyatro, Festival, Spor, Stand-up
    private LocalDateTime eventDate;
    private BigDecimal price;
    private String imageUrl;
    private LocalDateTime createdAt;
}
