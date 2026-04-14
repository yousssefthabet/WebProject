package com.slima.events.dto;

import com.slima.events.model.Event;
import com.slima.events.model.EventType;

import java.time.LocalDate;

public record EventResponse(
        Long id,
        String title,
        String description,
        String destination,
        LocalDate date,
        double price,
        EventType type
) {
    public static EventResponse from(Event e) {
        return new EventResponse(
                e.getId(),
                e.getTitle(),
                e.getDescription(),
                e.getDestination(),
                e.getDate(),
                e.getPrice(),
                e.getType()
        );
    }
}
