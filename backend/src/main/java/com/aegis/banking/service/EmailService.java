package com.aegis.banking.service;

import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {
    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    public void sendTransactionAlert(String email, String subject, String body) {
        log.info("Email notification queued to={} subject={} body={}", email, subject, body);
    }
}
