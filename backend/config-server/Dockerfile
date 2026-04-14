# syntax=docker/dockerfile:1
# Contexte de build : racine du dépôt (docker compose build.context: ..)
FROM eclipse-temurin:21-jdk-jammy AS build
WORKDIR /w
COPY pom.xml .
COPY mvnw .
COPY .mvn .mvn
RUN sed -i 's/\r$//' mvnw && chmod +x mvnw
COPY backend ./backend
RUN ./mvnw -B -q -pl backend/config-server -am package -DskipTests \
    && cp "$(ls backend/config-server/target/*.jar | grep -v plain | head -n1)" /w/app.jar

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /w/app.jar .
EXPOSE 8888
ENTRYPOINT ["java", "-jar", "app.jar"]
