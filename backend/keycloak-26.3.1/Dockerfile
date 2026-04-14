FROM eclipse-temurin:21-jre

WORKDIR /keycloak

# Copier les fichiers de Keycloak locaux
COPY . .

# Donner les permissions d'exécution aux scripts
RUN chmod +x /keycloak/bin/kc.sh

# Exposition du port
EXPOSE 8080

# Variables d'environnement par défaut
ENV KC_DB=dev-file
ENV KC_HOSTNAME=localhost
ENV KEYCLOAK_ADMIN=admin
ENV KEYCLOAK_ADMIN_PASSWORD=admin

# Lancement de Keycloak
CMD ["/keycloak/bin/kc.sh", "start-dev"]
