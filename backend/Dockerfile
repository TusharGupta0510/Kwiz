# ── Build stage: compile + package the Spring Boot jar ──
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cache dependencies first (only re-download when pom.xml changes)
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

COPY src ./src
RUN mvn -q -B clean package -DskipTests

# ── Runtime stage: slim JRE with just the jar ──
FROM eclipse-temurin:21-jre-alpine AS runtime
WORKDIR /app

# Run as a non-root user
RUN addgroup -S app && adduser -S app -G app
COPY --from=build /app/target/*.jar app.jar
# The runtime runs as a non-root user, so prepare the local media directory.
# It is intentionally only a demo fallback; managed free hosts use ephemeral disks.
RUN mkdir -p /app/uploads && chown -R app:app /app
USER app

EXPOSE 8080
# SPRING_PROFILES_ACTIVE, DB_URL, DB_USER, DB_PASS, REDIS_HOST, JWT_SECRET,
# CORS_ORIGINS, ZIPKIN_URL are supplied at runtime via environment variables.
# Render (and most PaaS providers) assigns PORT dynamically.  Keep 8080 as the
# local/Docker default while binding to the assigned port in hosted environments.
ENTRYPOINT ["sh", "-c", "exec java -Dserver.port=${PORT:-8080} -jar app.jar"]
