package com.example.propertyadmin.repository;

import com.example.propertyadmin.model.Lease;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaseRepository extends JpaRepository<Lease, Long> {
    boolean existsByUnit_UnitId(Long unitId);
    boolean existsByTenant_TenantId(Long tenantId);
    boolean existsByUnit_UnitIdAndLeaseStatus(Long unitId, String leaseStatus);
    boolean existsByLeaseNumber(String leaseNumber);
    boolean existsByLeaseNumberAndLeaseIdNot(String leaseNumber, Long leaseId);
    long countByLeaseStatus(String leaseStatus);
    List<Lease> findByLeaseStatusAndEndDateBefore(String leaseStatus, LocalDate date);
    List<Lease> findByLeaseStatusAndEndDateBetweenOrderByEndDate(String leaseStatus, LocalDate from, LocalDate to);

    @Query("select count(l) from Lease l where l.unit.unitId = :unitId and l.leaseStatus = 'Active' "
         + "and l.startDate <= :endDate and l.endDate >= :startDate and l.leaseId <> :excludeId")
    long countOverlapping(@Param("unitId") Long unitId, @Param("startDate") LocalDate startDate,
                          @Param("endDate") LocalDate endDate, @Param("excludeId") Long excludeId);
}
