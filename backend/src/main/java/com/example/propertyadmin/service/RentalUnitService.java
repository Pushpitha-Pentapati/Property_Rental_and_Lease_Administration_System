package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.Property;
import com.example.propertyadmin.model.RentalUnit;
import com.example.propertyadmin.repository.LeaseRepository;
import com.example.propertyadmin.repository.MaintenanceRequestRepository;
import com.example.propertyadmin.repository.RentalUnitRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class RentalUnitService {
    private final RentalUnitRepository repo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;
    private final RefResolver refs;

    public RentalUnitService(RentalUnitRepository repo, LeaseRepository leaseRepo,
                             MaintenanceRequestRepository requestRepo, RefResolver refs) {
        this.repo = repo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
        this.refs = refs;
    }

    public List<RentalUnit> findAll() { return repo.findAll(); }

    public RentalUnit findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Unit " + id + " not found"));
    }

    public RentalUnit create(RentalUnit u) {
        u.unitId = null;
        Property p = refs.property(u.property);
        if (repo.existsByProperty_PropertyIdAndUnitNumberIgnoreCase(p.propertyId, u.unitNumber))
            throw new BusinessException(HttpStatus.CONFLICT, "Unit " + u.unitNumber + " already exists in this property");
        u.property = p;
        u.unitStatus = "Vacant"; // becomes Occupied when an active lease is created
        return repo.save(u);
    }

    public RentalUnit update(Long id, RentalUnit in) {
        RentalUnit e = findById(id);
        Property p = refs.property(in.property);
        if (repo.existsByProperty_PropertyIdAndUnitNumberIgnoreCaseAndUnitIdNot(p.propertyId, in.unitNumber, id))
            throw new BusinessException(HttpStatus.CONFLICT, "Unit " + in.unitNumber + " already exists in this property");
        e.property = p;
        e.unitNumber = in.unitNumber;
        e.floor = in.floor;
        e.bedrooms = in.bedrooms;
        e.monthlyRent = in.monthlyRent;
        // unitStatus is NOT editable: it always reflects the active lease
        return repo.save(e);
    }

    public void delete(Long id) {
        RentalUnit e = findById(id);
        if (leaseRepo.existsByUnit_UnitId(id) || requestRepo.existsByUnit_UnitId(id))
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Unit has lease or maintenance history and cannot be deleted");
        repo.delete(e);
    }
}
