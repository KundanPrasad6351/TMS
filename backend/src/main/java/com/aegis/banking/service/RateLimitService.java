package com.aegis.banking.service;

import com.aegis.banking.exception.BankingException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RateLimitService {
    private static final int MAX_ATTEMPTS = 5;
    private static final long WINDOW_SECONDS = 900;
    private final Map<String, AttemptWindow> attempts = new ConcurrentHashMap<>();

    public void check(String key) {
        AttemptWindow window = attempts.compute(key, (ignored, current) -> {
            Instant now = Instant.now();
            if (current == null || current.expiresAt().isBefore(now)) {
                return new AttemptWindow(1, now.plusSeconds(WINDOW_SECONDS));
            }
            return new AttemptWindow(current.count() + 1, current.expiresAt());
        });
        if (window.count() > MAX_ATTEMPTS) {
            throw new BankingException("Too many attempts. Please try again later.", HttpStatus.TOO_MANY_REQUESTS);
        }
    }

    public void reset(String key) {
        attempts.remove(key);
    }

    private record AttemptWindow(int count, Instant expiresAt) {
    }
}
