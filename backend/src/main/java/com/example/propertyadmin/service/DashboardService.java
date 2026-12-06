package com.example.propertyadmin.service;

import com.example.propertyadmin.model.Lease;
import com.example.propertyadmin.repository.LeaseRepository;
import com.example.propertyadmin.repository.MaintenanceRequestRepository;
import com.example.propertyadmin.repository.PropertyRepository;
import com.example.propertyadmin.repository.RentalUnitRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class DashboardService {
    public record Summary(long totalProperties, long totalUnits, long occupiedUnits, long vacantUnits,
                          long activeLeases, long expiringSoon, long openRequests, List<Lease> expiringLeases) {}

    private final PropertyRepository propertyRepo;
    private final RentalUnitRepository unitRepo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;
    private final LeaseService leaseService;

    public DashboardService(PropertyRepository propertyRepo, RentalUnitRepository unitRepo, LeaseRepository leaseRepo,
                            MaintenanceRequestRepository requestRepo, LeaseService leaseService) {
        this.propertyRepo = propertyRepo;
        this.unitRepo = unitRepo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
        this.leaseService = leaseService;
    }

    public Summary summary() {
        leaseService.expireOldLeases();
        LocalDate today = LocalDate.now();
        List<Lease> expiring = leaseRepo.findByLeaseStatusAndEndDateBetweenOrderByEndDate("Active", today, today.plusDays(30));
        return new Summary(
                propertyRepo.count(),
                unitRepo.count(),
                unitRepo.countByUnitStatus("Occupied"),
                unitRepo.countByUnitStatus("Vacant"),
                leaseRepo.countByLeaseStatus("Active"),
                expiring.size(),
                requestRepo.countByStatusNot("Resolved"),
                expiring);
    }
}
