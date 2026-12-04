package com.ciftlik.hayvantakip.repository;

import com.ciftlik.hayvantakip.entity.Section;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SectionRepository extends JpaRepository<Section, Long> {

    long countByBarnId(Long barnId);

    List<Section> findAllByUserId(Long userId);

    Optional<Section> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByBarnIdAndUserId(Long barnId, Long userId);
}
