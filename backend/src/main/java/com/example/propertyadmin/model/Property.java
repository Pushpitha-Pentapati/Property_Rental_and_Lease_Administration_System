package com.example.propertyadmin.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@Table(name = "properties")
public class Property {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long propertyId;

    @NotBlank @Size(max = 20)
    @Column(nullable = false, unique = true, length = 20)
    public String propertyCode;

    @NotBlank @Size(max = 100)
    @Column(nullable = false, length = 100)
    public String propertyName;

    @NotBlank @Size(max = 30)
    @Column(nullable = false, length = 30)
    public String propertyType;

    @NotBlank @Size(max = 200)
    @Column(nullable = false, length = 200)
    public String address;

    @NotBlank @Size(max = 60)
    @Column(nullable = false, length = 60)
    public String city;

    @NotBlank @Size(max = 80)
    @Column(nullable = false, length = 80)
    public String managerName;

    @Column(nullable = false)
    public boolean active = true;
}
