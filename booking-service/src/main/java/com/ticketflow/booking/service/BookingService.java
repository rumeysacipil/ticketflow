package com.ticketflow.booking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ticketflow.booking.dto.*;
import com.ticketflow.booking.kafka.BookingEventProducer;
import com.ticketflow.booking.model.*;
import com.ticketflow.booking.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BookingService {

    private final EventRepository eventRepository;
    private final SeatRepository seatRepository;
    private final BookingRepository bookingRepository;
    private final SeatLockService seatLockService;
    private final BookingEventProducer eventProducer;
    private final ObjectMapper objectMapper;

    // Tüm etkinlikleri getir
    public List<EventResponse> getAllEvents() {
        return eventRepository.findAll().stream()
                .map(this::toEventResponse)
                .collect(Collectors.toList());
    }

    // Etkinliğe göre filtrele
    public List<EventResponse> getEventsByCategory(String category) {
        return eventRepository.findByCategory(category).stream()
                .map(this::toEventResponse)
                .collect(Collectors.toList());
    }

    /**
     * Etkinlikteki koltukları gerçek zamanlı durumlarıyla döner.
     *
     * Önemli nokta:
     * PostgreSQL'de AVAILABLE olsa bile Redis'te kilitli olabilir.
     * Bu yüzden her koltuk için Redis'e de bakıyoruz.
     * Frontend bu listeyle koltuk haritasını çizer.
     */
    public List<SeatResponse> getSeatsWithStatus(String eventId) {
        return seatRepository.findByEventId(eventId).stream()
                .map(seat -> {
                    String displayStatus = seat.getStatus().name();

                    // DB'de AVAILABLE ama Redis'te kilitliyse → LOCKED göster
                    if (seat.getStatus() == Seat.SeatStatus.AVAILABLE
                            && seatLockService.isLocked(eventId, seat.getSeatCode())) {
                        displayStatus = "LOCKED";
                    }

                    return SeatResponse.builder()
                            .seatCode(seat.getSeatCode())
                            .rowName(seat.getRowName())
                            .seatNumber(seat.getSeatNumber())
                            .status(displayStatus)
                            .build();
                })
                .collect(Collectors.toList());
    }

    /**
     * Koltuk kilitleme.
     *
     * Akış:
     * 1. Redis'e SET seat:eventId:seatCode userId NX EX 600
     * 2. NX → aynı anda 1000 istek gelse sadece 1 tanesi başarılı olur
     * 3. Başarılıysa → kullanıcı ödeme ekranına geçer (10 dk süresi var)
     * 4. Başarısızsa → "Bu koltuk şu an başkası tarafından seçiliyor" mesajı
     */
    public SeatLockResponse lockSeat(SeatLockRequest request) {
        // Koltuk DB'de SOLD mu?
        seatRepository.findByEventIdAndSeatCode(request.getEventId(), request.getSeatCode())
                .filter(s -> s.getStatus() == Seat.SeatStatus.SOLD)
                .ifPresent(s -> { throw new RuntimeException("Bu koltuk satılmış"); });

        boolean locked = seatLockService.lockSeat(
                request.getEventId(), request.getSeatCode(), request.getUserId());

        if (!locked) {
            return SeatLockResponse.builder()
                    .success(false)
                    .message("Bu koltuk şu an başkası tarafından seçiliyor")
                    .seatCode(request.getSeatCode())
                    .build();
        }

        return SeatLockResponse.builder()
                .success(true)
                .message("Koltuk başarıyla seçildi")
                .seatCode(request.getSeatCode())
                .lockDurationMinutes(10)
                .build();
    }

    /**
     * Rezervasyon oluştur → Kafka'ya event at.
     *
     * Bu aşamada kullanıcı ödeme ekranına yönlendirilir.
     * Booking PENDING olarak kaydedilir.
     * Ödeme sonucuna göre CONFIRMED veya CANCELLED olur
     * (PaymentEventConsumer'da güncellenir).
     *
     * NOT: Yeni rezervasyon oluşturulmadan önce, aynı kullanıcının
     * aynı etkinlik için eski PENDING rezervasyonları otomatik EXPIRED yapılır.
     */
    public BookingResponse createBooking(CreateBookingRequest request) {
        // Kilit hala geçerli mi?
        if (!seatLockService.isLocked(request.getEventId(), request.getSeatCode())) {
            throw new RuntimeException("Koltuk kilit süresi dolmuş. Lütfen tekrar seçin.");
        }

        // Kilidi kimin tuttuğu doğru kullanıcı mı?
        String lockOwner = seatLockService.getLockOwner(request.getEventId(), request.getSeatCode());
        if (!request.getUserId().equals(lockOwner)) {
            throw new RuntimeException("Bu koltuk size ait değil");
        }

        // Aynı kullanıcının aynı etkinlik için önceki PENDING rezervasyonlarını iptal et (Hata almamak için in-memory filtre)
        try {
            List<Booking> userBookings = bookingRepository.findByUserId(request.getUserId());
            if (userBookings != null) {
                for (Booking old : userBookings) {
                    if (request.getEventId().equals(old.getEventId()) && Booking.BookingStatus.PENDING == old.getStatus()) {
                        old.setStatus(Booking.BookingStatus.CANCELLED);
                        bookingRepository.save(old);
                        log.info("Eski PENDING rezervasyon iptal edildi: {} (koltuk: {})", old.getId(), old.getSeatCode());
                    }
                }
            }
        } catch (Exception ex) {
            log.error("Eski PENDING rezervasyonlar temizlenirken hata oluştu: {}", ex.getMessage());
        }

        Booking booking = Booking.builder()
                .id(UUID.randomUUID().toString())
                .userId(request.getUserId())
                .eventId(request.getEventId())
                .seatCode(request.getSeatCode())
                .status(Booking.BookingStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();

        bookingRepository.save(booking);

        // Kafka'ya event at (Kafka bağlantı hatası rezervasyonu engellemesin diye try-catch)
        try {
            if (eventProducer != null) {
                eventProducer.sendBookingCreated(objectMapper.writeValueAsString(booking));
            }
        } catch (Throwable e) {
            log.error("BookingCreated event gönderilemedi (Kafka kapalı olabilir): {}", e.getMessage());
        }

        return BookingResponse.builder()
                .bookingId(booking.getId())
                .eventId(booking.getEventId())
                .seatCode(booking.getSeatCode())
                .status(booking.getStatus().name())
                .createdAt(booking.getCreatedAt())
                .build();
    }

    // ID'ye göre tek etkinlik getir
    public EventResponse getEventById(String id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Etkinlik bulunamadı: " + id));
        return toEventResponse(event);
    }

    // Redis kilidi hâlâ geçerli mi?
    public boolean isLockValid(String eventId, String seatCode) {
        return seatLockService.isLocked(eventId, seatCode);
    }

    // Kullanıcının rezervasyonlarını getir
    public List<BookingResponse> getUserBookings(String userId) {
        return bookingRepository.findByUserId(userId).stream()
                .map(b -> BookingResponse.builder()
                        .bookingId(b.getId())
                        .eventId(b.getEventId())
                        .seatCode(b.getSeatCode())
                        .status(b.getStatus().name())
                        .createdAt(b.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    private EventResponse toEventResponse(Event event) {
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
