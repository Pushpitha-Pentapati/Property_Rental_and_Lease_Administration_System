package com.example.propertyadmin.repository;

import com.example.propertyadmin.model.MaintenanceRequest;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MaintenanceRequestRepository extends JpaRepository<MaintenanceRequest, Long> {
    boolean existsByUnit_UnitId(Long unitId);
    boolean existsByTenant_TenantId(Long tenantId);
    long countByStatusNot(String status);
}
