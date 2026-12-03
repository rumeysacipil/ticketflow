package com.ticketflow.booking.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "seats")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Seat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String eventId;
    private String seatCode;    // A1, B3 gibi

    private String rowName;     // A, B, C
    private Integer seatNumber; // 1, 2, 3

    @Enumerated(EnumType.STRING)
    private SeatStatus status;

    public enum SeatStatus {
        AVAILABLE,  // Müsait — yeşil
        LOCKED,     // Redis'te kilitli (biri seçiyor) — sarı
        SOLD        // Satıldı — kırmızı
    }
}
