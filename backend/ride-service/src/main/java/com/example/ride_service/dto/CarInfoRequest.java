package com.example.ride_service.dto;

import lombok.Data;
import org.springframework.web.multipart.MultipartFile;
import java.util.UUID;

@Data
public class CarInfoRequest {
    private String driverId;
    private String make;
    private String model;
    private String color;
    private int year;
    private MultipartFile car_image;
}
