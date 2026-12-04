package com.ciftlik.hayvantakip.service;

import java.util.Collections;
import java.util.List;
import java.util.Locale;

import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ciftlik.hayvantakip.dto.AnimalResponseDto;
import com.ciftlik.hayvantakip.dto.InseminationDto;
import com.ciftlik.hayvantakip.dto.SectionCreateDto;
import com.ciftlik.hayvantakip.dto.SectionResponseDto;
import com.ciftlik.hayvantakip.dto.VaccinationDto;
import com.ciftlik.hayvantakip.entity.AnimalStatus;
import com.ciftlik.hayvantakip.entity.Barn;
import com.ciftlik.hayvantakip.entity.Section;
import com.ciftlik.hayvantakip.entity.User;
import com.ciftlik.hayvantakip.exception.BusinessException;
import com.ciftlik.hayvantakip.exception.ResourceNotFoundException;
import com.ciftlik.hayvantakip.repository.AnimalRepository;
import com.ciftlik.hayvantakip.repository.BarnRepository;
import com.ciftlik.hayvantakip.repository.SectionRepository;
import com.ciftlik.hayvantakip.security.CurrentUserService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class SectionService {

        private static final int MAX_SECTIONS_PER_USER = 30;

        private final CurrentUserService currentUserService;
        private final SectionRepository sectionRepository;
        private final AnimalRepository animalRepository;
        private final BarnRepository barnRepository;

        @Transactional
        public SectionResponseDto createSection(SectionCreateDto createDto) {
                User currentUser = currentUserService.getCurrentUser();

                if (sectionRepository.countByUserId(currentUser.getId()) >= MAX_SECTIONS_PER_USER) {
                        throw new BusinessException("Hesap limitinize ulaştınız: En fazla "
                                        + MAX_SECTIONS_PER_USER + " padok oluşturabilirsiniz.");
                }

                if (createDto.capacity() == null || createDto.capacity() < 1) {
                        throw new BusinessException("Padok kapasitesi en az 1 olmalıdır!");
                }

                String type = (createDto.padokType() != null && !createDto.padokType().isBlank())
                                ? createDto.padokType().trim().toUpperCase(Locale.ROOT)
                                : "IKILI";

                Barn barn = null;
                if (createDto.barnId() != null) {
                        barn = barnRepository.findByIdAndUserId(createDto.barnId(), currentUser.getId())
                                        .orElseThrow(() -> new ResourceNotFoundException(
                                                        "Belirtilen ahır bulunamadı: " + createDto.barnId()));
                }

                Section section = new Section();
                section.setName(createDto.name().trim());
                section.setCapacity(createDto.capacity());
                section.setPadokType(type);
                section.setBarn(barn);
                section.setUser(currentUser);

                Section savedSection = sectionRepository.save(section);
                return convertToDto(savedSection);
        }

        @Transactional(readOnly = true)
        public List<SectionResponseDto> getAllSections() {
                Long userId = currentUserService.getCurrentUserId();
                return sectionRepository.findAllByUserId(userId).stream()
                                .map(this::convertToDto)
                                .toList();
        }

        @Transactional(readOnly = true)
        public SectionResponseDto getSectionById(Long id) {
                Long userId = currentUserService.getCurrentUserId();
                Section section = sectionRepository.findByIdAndUserId(id, userId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Belirtilen ID'ye sahip bölme bulunamadı: " + id));
                return convertToDto(section);
        }

        @Transactional
        public void deleteSection(Long id) {
                Long userId = currentUserService.getCurrentUserId();
                Section section = sectionRepository.findByIdAndUserId(id, userId)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Belirtilen ID'ye sahip bölme bulunamadı: " + id));

                int currentAnimalCount = animalRepository.countBySectionId(id);
                if (currentAnimalCount > 0) {
                        throw new BusinessException("Bu padok silinemez! İçinde " + currentAnimalCount
                                        + " adet hayvan bulunmaktadır. Lütfen önce hayvanları başka bir padoğa transfer edin.");
                }
                sectionRepository.delete(section);
        }

        private SectionResponseDto convertToDto(Section section) {
                List<AnimalResponseDto> animalDtos = Collections.emptyList();

                if (section.getAnimals() != null && Hibernate.isInitialized(section.getAnimals())) {
                        animalDtos = section.getAnimals().stream().map(animal -> {
                                Long motherId = null;
                                String motherTagNumber = null;

                                if (animal.getMother() != null && Hibernate.isInitialized(animal.getMother())) {
                                        motherId = animal.getMother().getId();
                                        motherTagNumber = animal.getMother().getTagNumber();
                                }

                                List<VaccinationDto> vDtos = (animal.getVaccinationRecords() != null
                                                && Hibernate.isInitialized(animal.getVaccinationRecords()))
                                                                ? animal.getVaccinationRecords().stream()
                                                                                .map(v -> new VaccinationDto(v.getId(),
                                                                                                v.getVaccineName(),
                                                                                                v.getAppliedDate(),
                                                                                                v.getNextDueDate(),
                                                                                                v.getNotes()))
                                                                                .toList()
                                                                : Collections.emptyList();

                                List<InseminationDto> iDtos = (animal.getInseminationRecords() != null
                                                && Hibernate.isInitialized(animal.getInseminationRecords()))
                                                                ? animal.getInseminationRecords().stream()
                                                                                .map(i -> new InseminationDto(i.getId(),
                                                                                                i.getInseminationDate(),
                                                                                                i.getExpectedBirthDate(),
                                                                                                i.getStatus(),
                                                                                                i.getBullInfo()))
                                                                                .toList()
                                                                : Collections.emptyList();

                                return new AnimalResponseDto(
                                                animal.getId(),
                                                animal.getTagNumber(),
                                                animal.getName(),
                                                animal.getBirthDate(),
                                                animal.getDeathDate(),
                                                animal.getGender(),
                                                animal.getBreed(),
                                                animal.getStatus(),
                                                section.getId(),
                                                section.getName(),
                                                motherId,
                                                motherTagNumber,
                                                animal.getSlotNumber(),
                                                vDtos,
                                                iDtos);
                        }).toList();
                }

                int activeAnimalCount = (int) animalRepository.countBySectionIdAndStatus(section.getId(),
                                AnimalStatus.AKTIF);

                Long barnId = section.getBarn() != null ? section.getBarn().getId() : null;
                String barnName = section.getBarn() != null ? section.getBarn().getName() : null;
                String padokType = section.getPadokType() != null ? section.getPadokType() : "IKILI";

                return new SectionResponseDto(
                                section.getId(),
                                section.getName(),
                                section.getCapacity(),
                                activeAnimalCount,
                                barnId,
                                barnName,
                                padokType,
                                animalDtos);
        }
}