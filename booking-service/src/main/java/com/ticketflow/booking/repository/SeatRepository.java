package com.ticketflow.booking.repository;

import com.ticketflow.booking.model.Seat;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

import org.springframework.transaction.annotation.Transactional;

public interface SeatRepository extends JpaRepository<Seat, Long> {
    List<Seat> findByEventId(String eventId);
    Optional<Seat> findByEventIdAndSeatCode(String eventId, String seatCode);
    long countByEventIdAndStatus(String eventId, Seat.SeatStatus status);

    @Transactional
    void deleteByEventId(String eventId);
}
