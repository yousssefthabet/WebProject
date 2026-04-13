package com.example.auth_service.controller;

import com.example.auth_service.dto.AuthResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.RestClientResponseException;

@RestControllerAdvice
public class AuthExceptionHandler {

    @ExceptionHandler(RestClientResponseException.class)
    public ResponseEntity<AuthResponse> handleRestClientResponse(RestClientResponseException ex) {
        HttpStatus status = HttpStatus.resolve(ex.getStatusCode().value());
        if (status == null) status = HttpStatus.BAD_GATEWAY;

        String details = ex.getResponseBodyAsString();
        String message = "Keycloak request failed (" + ex.getStatusCode().value() + ").";
        if (details != null && !details.isBlank()) {
            message = message + " " + details;
        }

        return ResponseEntity.status(status).body(AuthResponse.builder().message(message).build());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<AuthResponse> handleAny(Exception ex) {
        String msg = ex.getMessage() == null ? ex.getClass().getSimpleName() : ex.getMessage();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(AuthResponse.builder().message(msg).build());
    }
}

