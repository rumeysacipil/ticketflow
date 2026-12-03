package com.ticketflow.booking.controller;

import com.ticketflow.booking.dto.CreateEventRequest;
import com.ticketflow.booking.dto.EventResponse;
import com.ticketflow.booking.model.Event;
import com.ticketflow.booking.model.Seat;
import com.ticketflow.booking.repository.EventRepository;
import com.ticketflow.booking.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Admin etkinlik yönetimi.
 * Yeni etkinlik oluşturma, silme ve güncelleme.
 * İleriki aşamada ADMIN rolü kontrolü eklenebilir.
 */
@RestController
@RequestMapping("/api/admin/events")
@RequiredArgsConstructor
public class AdminEventController {

    private final EventRepository eventRepository;
    private final SeatRepository seatRepository;

    /**
     * POST /api/admin/events — Yeni etkinlik oluştur + koltukları otomatik oluştur.
     *
     * Örnek body:
     * {
     *   "name": "Tarkan Konseri",
     *   "venue": "KüçükÇiftlik Park",
     *   "city": "İstanbul",
     *   "category": "Konser",
     *   "eventDate": "2026-09-15 21:00:00",
     *   "price": 750.00,
     *   "imageUrl": "https://placehold.co/400x200",
     *   "seatRows": 3,
     *   "seatsPerRow": 5
     * }
     */
    @PostMapping
    public ResponseEntity<EventResponse> createEvent(@RequestBody CreateEventRequest request) {
        String eventId = UUID.randomUUID().toString();

        Event event = Event.builder()
                .id(eventId)
                .name(request.getName())
                .venue(request.getVenue())
                .city(request.getCity())
                .category(request.getCategory())
                .eventDate(LocalDateTime.parse(request.getEventDate(),
                        DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                .price(request.getPrice())
                .imageUrl(request.getImageUrl())
                .createdAt(LocalDateTime.now())
                .build();

        eventRepository.save(event);

        // Koltukları otomatik oluştur (A1, A2, ..., B1, B2, ...)
        List<Seat> seats = new ArrayList<>();
        int rows = request.getSeatRows() > 0 ? request.getSeatRows() : 2;
        int perRow = request.getSeatsPerRow() > 0 ? request.getSeatsPerRow() : 5;

        for (int r = 0; r < rows; r++) {
            String rowName = String.valueOf((char) ('A' + r));
            for (int s = 1; s <= perRow; s++) {
                seats.add(Seat.builder()
                        .eventId(eventId)
                        .seatCode(rowName + s)
                        .rowName(rowName)
                        .seatNumber(s)
                        .status(Seat.SeatStatus.AVAILABLE)
                        .build());
            }
        }

        seatRepository.saveAll(seats);

        EventResponse response = EventResponse.builder()
                .id(eventId)
                .name(event.getName())
                .venue(event.getVenue())
                .city(event.getCity())
                .category(event.getCategory())
                .eventDate(event.getEventDate())
                .price(event.getPrice())
                .imageUrl(event.getImageUrl())
                .availableSeatCount(seats.size())
                .build();

        return ResponseEntity.ok(response);
    }

    // DELETE /api/admin/events/{id} — Etkinlik sil
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteEvent(@PathVariable String id) {
        seatRepository.deleteByEventId(id);
        eventRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Etkinlik silindi", "eventId", id));
    }
}
