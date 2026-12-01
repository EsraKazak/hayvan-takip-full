// LoginRequest.java
package com.ciftlik.hayvantakip.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "E-posta boş olamaz.") @Email String email,

        @NotBlank(message = "Şifre boş olamaz.") String password) {
}