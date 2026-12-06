package com.example.propertyadmin.repository;

import com.example.propertyadmin.model.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    boolean existsByTenantCode(String tenantCode);
    boolean existsByTenantCodeAndTenantIdNot(String tenantCode, Long tenantId);
}
