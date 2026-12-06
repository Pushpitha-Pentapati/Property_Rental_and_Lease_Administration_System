package com.example.propertyadmin.repository;

import com.example.propertyadmin.model.RentalUnit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RentalUnitRepository extends JpaRepository<RentalUnit, Long> {
    boolean existsByProperty_PropertyId(Long propertyId);
    boolean existsByProperty_PropertyIdAndUnitNumberIgnoreCase(Long propertyId, String unitNumber);
    boolean existsByProperty_PropertyIdAndUnitNumberIgnoreCaseAndUnitIdNot(Long propertyId, String unitNumber, Long unitId);
    long countByUnitStatus(String unitStatus);
}
