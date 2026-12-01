// AuthResponse.java
package com.ciftlik.hayvantakip.dto;

public record AuthResponse(
        String token,
        Long userId,
        String fullName,
        String email,
        String farmName,
        String role) {
}