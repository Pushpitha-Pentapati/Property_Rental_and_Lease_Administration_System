package com.example.propertyadmin.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "rental_units")
public class RentalUnit {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long unitId;

    @NotNull(message = "Property is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "property_id", nullable = false)
    public Property property;

    @NotBlank @Size(max = 20)
    @Column(nullable = false, length = 20)
    public String unitNumber;

    @NotNull @Min(0) @Max(200)
    @Column(name = "floor_no", nullable = false)
    public Integer floor;

    @NotNull @Min(0) @Max(20)
    @Column(nullable = false)
    public Integer bedrooms;

    @NotNull @DecimalMin(value = "0.01", message = "must be greater than 0") @Digits(integer = 8, fraction = 2)
    @Column(nullable = false, precision = 10, scale = 2)
    public BigDecimal monthlyRent;

    /** Vacant or Occupied. Maintained automatically from leases. */
    @Column(nullable = false, length = 20)
    public String unitStatus = "Vacant";
}
