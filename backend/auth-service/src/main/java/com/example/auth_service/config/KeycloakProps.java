package com.example.auth_service.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "keycloak")
public record KeycloakProps(
        String baseUrl,
        String realm,
        String publicClientId,
        String adminUsername,
        String adminPassword
) {
}

