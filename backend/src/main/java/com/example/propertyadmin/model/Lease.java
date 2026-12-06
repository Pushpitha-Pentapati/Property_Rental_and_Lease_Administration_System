package com.example.propertyadmin.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "leases")
public class Lease {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long leaseId;

    @NotBlank @Size(max = 30)
    @Column(nullable = false, unique = true, length = 30)
    public String leaseNumber;

    @NotNull(message = "Unit is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "unit_id", nullable = false)
    public RentalUnit unit;

    @NotNull(message = "Tenant is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    public Tenant tenant;

    @NotNull
    @Column(nullable = false)
    public LocalDate startDate;

    @NotNull
    @Column(nullable = false)
    public LocalDate endDate;

    @NotNull @DecimalMin(value = "0.01", message = "must be greater than 0") @Digits(integer = 8, fraction = 2)
    @Column(nullable = false, precision = 10, scale = 2)
    public BigDecimal monthlyRent;

    @NotNull @DecimalMin(value = "0.00") @Digits(integer = 8, fraction = 2)
    @Column(nullable = false, precision = 10, scale = 2)
    public BigDecimal depositAmount;

    /** Active, Expired or Cancelled */
    @Pattern(regexp = "Active|Expired|Cancelled", message = "must be Active, Expired or Cancelled")
    @Column(nullable = false, length = 20)
    public String leaseStatus = "Active";
}
