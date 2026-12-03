package com.ticketflow.booking.controller;

import com.ticketflow.booking.dto.*;
import com.ticketflow.booking.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    // GET /api/events — tüm etkinlikler
    @GetMapping("/events")
    public ResponseEntity<List<EventResponse>> getAllEvents() {
        return ResponseEntity.ok(bookingService.getAllEvents());
    }

    // GET /api/events/{id} — ID'ye göre tek etkinlik getir
    @GetMapping("/events/{id}")
    public ResponseEntity<EventResponse> getEventById(@PathVariable String id) {
        return ResponseEntity.ok(bookingService.getEventById(id));
    }

    // GET /api/events?category=Konser — kategoriye göre filtrele
    @GetMapping("/events/filter")
    public ResponseEntity<List<EventResponse>> getByCategory(@RequestParam String category) {
        return ResponseEntity.ok(bookingService.getEventsByCategory(category));
    }

    // GET /api/events/{eventId}/seats — koltuk durumları (Redis + DB)
    @GetMapping("/events/{eventId}/seats")
    public ResponseEntity<List<SeatResponse>> getSeats(@PathVariable String eventId) {
        return ResponseEntity.ok(bookingService.getSeatsWithStatus(eventId));
    }

    // POST /api/bookings/lock — koltuğu kilitle (Redis)
    @PostMapping("/bookings/lock")
    public ResponseEntity<SeatLockResponse> lockSeat(@Valid @RequestBody SeatLockRequest request) {
        return ResponseEntity.ok(bookingService.lockSeat(request));
    }

    // POST /api/bookings — rezervasyon oluştur
    @PostMapping("/bookings")
    public ResponseEntity<BookingResponse> createBooking(@Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.ok(bookingService.createBooking(request));
    }

    // GET /api/bookings/user/{userId} — kullanıcının rezervasyonları
    @GetMapping("/bookings/user/{userId}")
    public ResponseEntity<List<BookingResponse>> getUserBookings(@PathVariable String userId) {
        return ResponseEntity.ok(bookingService.getUserBookings(userId));
    }

    // GET /api/bookings/lock/check?eventId=X&seatCode=Y — Redis kilidi hâlâ geçerli mi?
    @GetMapping("/bookings/lock/check")
    public ResponseEntity<Boolean> checkLock(
            @RequestParam String eventId,
            @RequestParam String seatCode) {
        return ResponseEntity.ok(bookingService.isLockValid(eventId, seatCode));
    }
}
