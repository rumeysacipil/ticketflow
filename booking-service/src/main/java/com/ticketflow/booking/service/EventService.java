package com.ticketflow.booking.service;

import com.ticketflow.booking.dto.EventResponse;
import com.ticketflow.booking.model.Seat;
import com.ticketflow.booking.repository.EventRepository;
import com.ticketflow.booking.repository.SeatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Etkinlik sorgulama servisi.
 * BookingService'ten ayırıyoruz — tek sorumluluk prensibi (SRP).
 * Her sınıfın tek bir amacı olmalı.
 */
@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final SeatRepository seatRepository;

    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<EventResponse> getByCategory(String category) {
        return eventRepository.findByCategory(category).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public EventResponse getById(String eventId) {
        return eventRepository.findById(eventId)
                .map(this::toResponse)
                .orElseThrow(() -> new RuntimeException("Etkinlik bulunamadı: " + eventId));
    }

    private EventResponse toResponse(com.ticketflow.booking.model.Event event) {
        long available = seatRepository.countByEventIdAndStatus(event.getId(), Seat.SeatStatus.AVAILABLE);
        return EventResponse.builder()
                .id(event.getId())
                .name(event.getName())
                .venue(event.getVenue())
                .city(event.getCity())
                .category(event.getCategory())
                .eventDate(event.getEventDate())
                .price(event.getPrice())
                .imageUrl(event.getImageUrl())
                .availableSeatCount((int) available)
                .build();
    }
}
