package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.Property;
import com.example.propertyadmin.model.RentalUnit;
import com.example.propertyadmin.model.Tenant;
import com.example.propertyadmin.repository.PropertyRepository;
import com.example.propertyadmin.repository.RentalUnitRepository;
import com.example.propertyadmin.repository.TenantRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

/** Turns the {"unitId": 1}-style references sent by the client into real, existing entities. */
@Component
public class RefResolver {
    private final PropertyRepository propertyRepo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;

    public RefResolver(PropertyRepository propertyRepo, RentalUnitRepository unitRepo, TenantRepository tenantRepo) {
        this.propertyRepo = propertyRepo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
    }

    public Property property(Property ref) {
        if (ref == null || ref.propertyId == null) throw new BusinessException(HttpStatus.BAD_REQUEST, "Property is required");
        return propertyRepo.findById(ref.propertyId)
                .orElseThrow(() -> new NotFoundException("Property " + ref.propertyId + " not found"));
    }

    public RentalUnit unit(RentalUnit ref) {
        if (ref == null || ref.unitId == null) throw new BusinessException(HttpStatus.BAD_REQUEST, "Unit is required");
        return unitRepo.findById(ref.unitId)
                .orElseThrow(() -> new NotFoundException("Unit " + ref.unitId + " not found"));
    }

    public Tenant tenant(Tenant ref) {
        if (ref == null || ref.tenantId == null) throw new BusinessException(HttpStatus.BAD_REQUEST, "Tenant is required");
        return tenantRepo.findById(ref.tenantId)
                .orElseThrow(() -> new NotFoundException("Tenant " + ref.tenantId + " not found"));
    }
}
