package com.example.auth_service.controller;

import com.example.auth_service.dto.AuthResponse;
import com.example.auth_service.dto.LoginRequest;
import com.example.auth_service.dto.RegisterRequest;
import com.example.auth_service.service.KeycloakService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.HashMap;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class AuthRestController {

    private final KeycloakService keycloakService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        if (request.getPassword() == null || !request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        String role = (request.getRole() == null || request.getRole().isBlank())
                ? "ROLE_PASSENGER"
                : request.getRole().toUpperCase();

        String userId = keycloakService.createUserAndAssignRealmRole(
                request.getEmail(),
                request.getUsername(),
                request.getFirstName(),
                request.getLastName(),
                request.getPassword(),
                role
        );

        return ResponseEntity.ok(AuthResponse.builder()
                .message("User registered successfully")
                .id(userId)
                .username(request.getUsername())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .roles(Set.of(role))
                .build());
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        Map<String, Object> token = keycloakService.passwordGrantToken(request.getEmail(), request.getPassword());
        String access = token == null ? null : (String) token.get("access_token");
        String refresh = token == null ? null : (String) token.get("refresh_token");

        if (access == null || access.isBlank()) {
            throw new RuntimeException("Keycloak did not return access_token");
        }

        return ResponseEntity.ok(AuthResponse.builder()
                .access(access)
                .refresh(refresh)
                .message("Login successful")
                .build());
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> me(@AuthenticationPrincipal Jwt jwt) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("sub", jwt.getSubject());
        payload.put("preferred_username", jwt.getClaimAsString("preferred_username"));
        payload.put("email", jwt.getClaimAsString("email"));
        payload.put("given_name", jwt.getClaimAsString("given_name"));
        payload.put("family_name", jwt.getClaimAsString("family_name"));
        payload.put("claims", jwt.getClaims());
        return ResponseEntity.ok(payload);
    }
}
