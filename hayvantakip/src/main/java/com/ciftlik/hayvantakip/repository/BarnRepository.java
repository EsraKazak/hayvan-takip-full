package com.ciftlik.hayvantakip.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ciftlik.hayvantakip.entity.Barn;

public interface BarnRepository extends JpaRepository<Barn, Long> {
    boolean existsByNameIgnoreCase(String name);

    List<Barn> findAllByUserId(Long userId);

    Optional<Barn> findByIdAndUserId(Long id, Long userId);

    boolean existsByNameIgnoreCaseAndUserId(String name, Long userId);

    long countByUserId(Long userId);

}
