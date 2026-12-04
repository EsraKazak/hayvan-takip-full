package com.ciftlik.hayvantakip.repository;

import java.util.*;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ciftlik.hayvantakip.entity.NotificationRecipient;

public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, Long> {
    List<NotificationRecipient> findByActiveTrue();

    boolean existsByEmail(String email);

    List<NotificationRecipient> findAllByUserId(Long userId);

    Optional<NotificationRecipient> findByIdAndUserId(Long id, Long userId);

    boolean existsByEmailIgnoreCaseAndUserId(String email, Long userId);
}
