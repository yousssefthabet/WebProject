package com.example.auth_service.dto;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String access;
    private String refresh;
    private String message;
    private String id;
    private String username;
    private String firstName;
    private String lastName;
    private java.util.Set<String> roles;
}
