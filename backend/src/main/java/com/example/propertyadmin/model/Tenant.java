package com.example.propertyadmin.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "tenants")
public class Tenant {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long tenantId;

    @NotBlank @Size(max = 20)
    @Column(nullable = false, unique = true, length = 20)
    public String tenantCode;

    @NotBlank @Size(max = 100)
    @Column(nullable = false, length = 100)
    public String fullName;

    @NotBlank @Pattern(regexp = "^[0-9+\\-\\s]{7,15}$", message = "must be 7-15 digits (may include + - and spaces)")
    @Column(nullable = false, length = 20)
    public String phone;

    @NotBlank @Email @Size(max = 100)
    @Column(nullable = false, length = 100)
    public String email;

    @NotBlank @Size(max = 200)
    @Column(nullable = false, length = 200)
    public String currentAddress;
}
