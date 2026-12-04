package com.ciftlik.hayvantakip.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ciftlik.hayvantakip.dto.BarnDto;
import com.ciftlik.hayvantakip.entity.Barn;
import com.ciftlik.hayvantakip.entity.User;
import com.ciftlik.hayvantakip.exception.BusinessException;
import com.ciftlik.hayvantakip.exception.ResourceNotFoundException;
import com.ciftlik.hayvantakip.repository.BarnRepository;
import com.ciftlik.hayvantakip.repository.SectionRepository;
import com.ciftlik.hayvantakip.security.CurrentUserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/barns")
@RequiredArgsConstructor
public class BarnController {

    private static final int MAX_BARNS_PER_USER = 5;

    private final BarnRepository barnRepository;
    private final SectionRepository sectionRepository;
    private final CurrentUserService currentUserService;

    @GetMapping
    public ResponseEntity<List<BarnDto>> getAllBarns() {
        Long userId = currentUserService.getCurrentUserId();
        List<BarnDto> barns = barnRepository.findAllByUserId(userId).stream()
                .map(b -> new BarnDto(b.getId(), b.getName(), b.getDescription()))
                .toList();
        return ResponseEntity.ok(barns);
    }

    @PostMapping
    public ResponseEntity<BarnDto> createBarn(@RequestBody BarnDto dto) {
        User currentUser = currentUserService.getCurrentUser();
        if (dto.name() == null || dto.name().isBlank()) {
            throw new BusinessException("Ahır adı boş olamaz!");
        }
        if (barnRepository.countByUserId(currentUser.getId()) >= MAX_BARNS_PER_USER) {
            throw new BusinessException(
                    "Hesap limitinize ulaştınız: En fazla " + MAX_BARNS_PER_USER + " ahır oluşturabilirsiniz.");
        }
        if (barnRepository.existsByNameIgnoreCaseAndUserId(dto.name().trim(), currentUser.getId())) {
            throw new BusinessException("Bu ahır adı hesabınızda zaten mevcut!");
        }

        Barn barn = new Barn();
        barn.setName(dto.name().trim());
        barn.setDescription(dto.description() != null ? dto.description().trim() : null);
        barn.setUser(currentUser);

        Barn saved = barnRepository.save(barn);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new BarnDto(saved.getId(), saved.getName(), saved.getDescription()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBarn(@PathVariable Long id) {
        Long userId = currentUserService.getCurrentUserId();
        Barn barn = barnRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Ahır bulunamadı: " + id));

        long sectionCount = sectionRepository.countByBarnIdAndUserId(id, userId);
        if (sectionCount > 0) {
            throw new BusinessException("Bu ahır silinemez! İçinde " + sectionCount + " adet padok bulunmaktadır.");
        }
        barnRepository.delete(barn);
        return ResponseEntity.noContent().build();
    }
}