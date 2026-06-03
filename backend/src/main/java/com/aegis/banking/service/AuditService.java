package com.aegis.banking.service;

import com.aegis.banking.entity.AuditLog;
import com.aegis.banking.entity.User;
import com.aegis.banking.repository.AuditLogRepository;
import com.aegis.banking.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuditService {
    private static final Logger log = LoggerFactory.getLogger(AuditService.class);
    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;

    @Transactional
    public void record(String action, String resourceType, String resourceId, String details) {
        AuditLog audit = new AuditLog();
        audit.setAction(action);
        audit.setResourceType(resourceType);
        audit.setResourceId(resourceId);
        audit.setDetails(details);
        currentUser().ifPresent(audit::setActor);
        auditLogRepository.save(audit);
        log.info("Audit action={} resourceType={} resourceId={}", action, resourceType, resourceId);
    }

    private java.util.Optional<User> currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return java.util.Optional.empty();
        }
        return userRepository.findByUsername(auth.getName());
    }
}
