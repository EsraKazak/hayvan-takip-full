package com.ciftlik.hayvantakip.service;

import com.ciftlik.hayvantakip.dto.AuthResponse;
import com.ciftlik.hayvantakip.dto.LoginRequest;
import com.ciftlik.hayvantakip.dto.RegisterRequest;
import com.ciftlik.hayvantakip.entity.Role;
import com.ciftlik.hayvantakip.entity.User;
import com.ciftlik.hayvantakip.exception.BusinessException;
import com.ciftlik.hayvantakip.repository.UserRepository;
import com.ciftlik.hayvantakip.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String cleanEmail = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new BusinessException("Bu e-posta adresi ile zaten bir hesap mevcut!");
        }

        User user = User.builder()
                .fullName(request.fullName().trim())
                .email(cleanEmail)
                .password(passwordEncoder.encode(request.password()))
                .farmName(request.farmName() != null && !request.farmName().isBlank()
                        ? request.farmName().trim()
                        : null)
                .role(Role.USER)
                .enabled(true)
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);

        return new AuthResponse(
                token,
                saved.getId(),
                saved.getFullName(),
                saved.getEmail(),
                saved.getFarmName(),
                saved.getRole().name());
    }

    public AuthResponse login(LoginRequest request) {
        String cleanEmail = request.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(cleanEmail, request.password()));

        User user = userRepository.findByEmailIgnoreCase(cleanEmail)
                .orElseThrow(() -> new BusinessException("E-posta veya şifre hatalı!"));

        String token = jwtService.generateToken(user);

        return new AuthResponse(
                token,
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getFarmName(),
                user.getRole().name());
    }
}