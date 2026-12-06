package com.example.propertyadmin.repository;

import com.example.propertyadmin.model.Property;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PropertyRepository extends JpaRepository<Property, Long> {
    boolean existsByPropertyCode(String propertyCode);
    boolean existsByPropertyCodeAndPropertyIdNot(String propertyCode, Long propertyId);
}
