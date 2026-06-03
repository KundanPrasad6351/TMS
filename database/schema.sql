-- MySQL schema is managed by Flyway in backend/src/main/resources/db/migration.
-- Run docker compose up -d mysql, then mvn spring-boot:run from backend.
SOURCE ../backend/src/main/resources/db/migration/V1__schema.sql;
