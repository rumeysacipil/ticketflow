package com.ticketflow.user.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @Email(message = "Geçerli bir email girin")
    @NotBlank
    private String email;

    @Size(min = 6, message = "Şifre en az 6 karakter olmalı")
    @NotBlank
    private String password;

    @NotBlank
    private String fullName;
}
