// RegisterRequest.java
package com.ciftlik.hayvantakip.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Ad Soyad boş olamaz.") @Size(min = 2, max = 100) String fullName,

        @NotBlank(message = "E-posta boş olamaz.") @Email(message = "Geçerli bir e-posta adresi girin.") String email,

        @NotBlank(message = "Şifre boş olamaz.") @Size(min = 6, max = 100, message = "Şifre en az 6 karakter olmalıdır.") String password,

        String farmName) {
}