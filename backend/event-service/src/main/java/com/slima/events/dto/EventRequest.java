package com.slima.events.dto;

import com.slima.events.model.EventType;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record EventRequest(
        @NotBlank(message = "Title is required")
        @Size(max = 255)
        String title,
        @Size(max = 2000)
        String description,
        @NotBlank(message = "Destination is required")
        @Size(max = 255)
        String destination,
        @NotNull(message = "Date is required")
        LocalDate date,
        @Min(0) @Max(999999)
        double price,
        @NotNull(message = "Type is required")
        EventType type,
        Long organizerId
) {}
