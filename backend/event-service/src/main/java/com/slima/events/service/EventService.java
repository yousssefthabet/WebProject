package com.slima.events.service;

import com.slima.events.client.OrganizerStubClient;
import com.slima.events.dto.EventRequest;
import com.slima.events.dto.EventResponse;
import com.slima.events.dto.OrganizerStubResponse;
import com.slima.events.model.Event;
import com.slima.events.model.EventType;
import com.slima.events.repository.EventRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final OrganizerStubClient organizerStubClient;

    public EventService(EventRepository eventRepository,
                        OrganizerStubClient organizerStubClient) {
        this.eventRepository = eventRepository;
        this.organizerStubClient = organizerStubClient;
    }

    @Transactional(readOnly = true)
    public Page<EventResponse> findAll(EventType type, String destination,
                                       Double minPrice, Double maxPrice,
                                       LocalDate fromDate, LocalDate toDate,
                                       Pageable pageable) {
        return eventRepository.findByFilters(type, destination, minPrice, maxPrice, fromDate, toDate, pageable)
                .map(EventResponse::from);
    }

    @Transactional(readOnly = true)
    public Page<EventResponse> findUpcoming(Pageable pageable) {
        return eventRepository.findUpcoming(LocalDate.now(), pageable).map(EventResponse::from);
    }

    @Transactional(readOnly = true)
    public EventResponse findById(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found: " + id));
        return EventResponse.from(event);
    }

    @Transactional
    public EventResponse create(EventRequest request) {
        if (request.organizerId() != null) {
            OrganizerStubResponse organizer = organizerStubClient.getOrganizer(request.organizerId());
            if (organizer == null || !organizer.valid()) {
                throw new IllegalArgumentException("Invalid organizer: " + request.organizerId());
            }
        }
        Event event = new Event(
                request.title(),
                request.description(),
                request.destination(),
                request.date(),
                request.price(),
                request.type()
        );
        event = eventRepository.save(event);
        return EventResponse.from(event);
    }

    @Transactional
    public EventResponse update(Long id, EventRequest request) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found: " + id));
        if (request.organizerId() != null) {
            OrganizerStubResponse organizer = organizerStubClient.getOrganizer(request.organizerId());
            if (organizer == null || !organizer.valid()) {
                throw new IllegalArgumentException("Invalid organizer: " + request.organizerId());
            }
        }
        event.setTitle(request.title());
        event.setDescription(request.description());
        event.setDestination(request.destination());
        event.setDate(request.date());
        event.setPrice(request.price());
        event.setType(request.type());
        event = eventRepository.save(event);
        return EventResponse.from(event);
    }

    @Transactional
    public void delete(Long id) {
        Event event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Event not found: " + id));
        eventRepository.delete(event);
    }
}
