package com.ticketflow.booking.repository;

import com.ticketflow.booking.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, String> {
    List<Event> findByCategory(String category);
    List<Event> findByCityIgnoreCase(String city);
}
