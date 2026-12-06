package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.Lease;
import com.example.propertyadmin.model.RentalUnit;
import com.example.propertyadmin.repository.LeaseRepository;
import com.example.propertyadmin.repository.RentalUnitRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class LeaseService {
    private static final Long NO_LEASE = -1L;

    private final LeaseRepository repo;
    private final RentalUnitRepository unitRepo;
    private final RefResolver refs;

    public LeaseService(LeaseRepository repo, RentalUnitRepository unitRepo, RefResolver refs) {
        this.repo = repo;
        this.unitRepo = unitRepo;
        this.refs = refs;
    }

    public List<Lease> findAll() {
        expireOldLeases();
        return repo.findAll();
    }

    public Lease findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Lease " + id + " not found"));
    }

    public Lease create(Lease l) {
        l.leaseId = null;
        l.unit = refs.unit(l.unit);
        l.tenant = refs.tenant(l.tenant);
        l.leaseStatus = "Active";
        if (repo.existsByLeaseNumber(l.leaseNumber))
            throw new BusinessException(HttpStatus.CONFLICT, "Lease number '" + l.leaseNumber + "' already exists");
        validateDates(l, NO_LEASE);
        Lease saved = repo.save(l);
        syncUnitStatus(saved.unit.unitId);
        return saved;
    }

    public Lease update(Long id, Lease in) {
        Lease e = findById(id);
        Long oldUnitId = e.unit.unitId;
        in.unit = refs.unit(in.unit);
        in.tenant = refs.tenant(in.tenant);
        if (in.leaseStatus == null) in.leaseStatus = e.leaseStatus;
        if (repo.existsByLeaseNumberAndLeaseIdNot(in.leaseNumber, id))
            throw new BusinessException(HttpStatus.CONFLICT, "Lease number '" + in.leaseNumber + "' already exists");
        validateDates(in, id);
        e.leaseNumber = in.leaseNumber;
        e.unit = in.unit;
        e.tenant = in.tenant;
        e.startDate = in.startDate;
        e.endDate = in.endDate;
        e.monthlyRent = in.monthlyRent;
        e.depositAmount = in.depositAmount;
        e.leaseStatus = in.leaseStatus;
        Lease saved = repo.save(e);
        syncUnitStatus(oldUnitId);
        syncUnitStatus(saved.unit.unitId);
        return saved;
    }

    /** DELETE on a lease is status-based: the lease is cancelled, never removed, and the unit is freed. */
    public Lease cancel(Long id) {
        Lease e = findById(id);
        if (!"Active".equals(e.leaseStatus))
            throw new BusinessException(HttpStatus.CONFLICT, "Only active leases can be cancelled");
        e.leaseStatus = "Cancelled";
        Lease saved = repo.save(e);
        syncUnitStatus(saved.unit.unitId);
        return saved;
    }

    /** Active leases whose end date has passed become Expired and their unit becomes Vacant. */
    public void expireOldLeases() {
        for (Lease l : repo.findByLeaseStatusAndEndDateBefore("Active", LocalDate.now())) {
            l.leaseStatus = "Expired";
            repo.save(l);
            syncUnitStatus(l.unit.unitId);
        }
    }

    private void validateDates(Lease l, Long excludeId) {
        if (!l.endDate.isAfter(l.startDate))
            throw new BusinessException(HttpStatus.BAD_REQUEST, "End date must be after start date");
        if ("Active".equals(l.leaseStatus)
                && repo.countOverlapping(l.unit.unitId, l.startDate, l.endDate, excludeId) > 0)
            throw new BusinessException(HttpStatus.CONFLICT,
                    "This unit already has an active lease that overlaps these dates");
    }

    private void syncUnitStatus(Long unitId) {
        RentalUnit u = unitRepo.findById(unitId).orElse(null);
        if (u == null) return;
        u.unitStatus = repo.existsByUnit_UnitIdAndLeaseStatus(unitId, "Active") ? "Occupied" : "Vacant";
        unitRepo.save(u);
    }
}
