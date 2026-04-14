package com.example.ride_service.dto;

import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter
@Setter
public class BookingCreateRequest {
    private UUID ride;
    private Integer seats;
    private String message;
}

