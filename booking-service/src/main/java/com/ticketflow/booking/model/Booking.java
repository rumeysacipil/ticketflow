package com.ticketflow.booking.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bookings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Booking {

    @Id
    private String id;          // UUID

    private String userId;
    private String eventId;
    private String seatCode;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    private LocalDateTime createdAt;

    public enum BookingStatus {
        PENDING,    // Ödeme bekleniyor
        CONFIRMED,  // Ödeme başarılı
        CANCELLED   // Ödeme başarısız veya iptal
    }
}
