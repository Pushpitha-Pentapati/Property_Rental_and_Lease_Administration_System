package com.example.propertyadmin.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "maintenance_requests")
public class MaintenanceRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long requestId;

    @NotNull(message = "Unit is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "unit_id", nullable = false)
    public RentalUnit unit;

    @NotNull(message = "Tenant is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "tenant_id", nullable = false)
    public Tenant tenant;

    @Column(nullable = false)
    public LocalDate requestDate;

    @NotBlank @Size(max = 50)
    @Column(nullable = false, length = 50)
    public String issueCategory;

    @NotBlank @Size(max = 500)
    @Column(nullable = false, length = 500)
    public String description;

    @NotBlank @Pattern(regexp = "Low|Medium|High", message = "must be Low, Medium or High")
    @Column(nullable = false, length = 10)
    public String priority;

    /** Open -> Assigned -> In Progress -> Resolved */
    @Pattern(regexp = "Open|Assigned|In Progress|Resolved", message = "must be Open, Assigned, In Progress or Resolved")
    @Column(nullable = false, length = 20)
    public String status = "Open";

    @Size(max = 500)
    @Column(length = 500)
    public String resolutionNotes;
}
