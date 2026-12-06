package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.Tenant;
import com.example.propertyadmin.repository.LeaseRepository;
import com.example.propertyadmin.repository.MaintenanceRequestRepository;
import com.example.propertyadmin.repository.TenantRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class TenantService {
    private final TenantRepository repo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;

    public TenantService(TenantRepository repo, LeaseRepository leaseRepo, MaintenanceRequestRepository requestRepo) {
        this.repo = repo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
    }

    public List<Tenant> findAll() { return repo.findAll(); }

    public Tenant findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Tenant " + id + " not found"));
    }

    public Tenant create(Tenant t) {
        t.tenantId = null;
        if (repo.existsByTenantCode(t.tenantCode))
            throw new BusinessException(HttpStatus.CONFLICT, "Tenant code '" + t.tenantCode + "' already exists");
        return repo.save(t);
    }

    public Tenant update(Long id, Tenant in) {
        Tenant e = findById(id);
        if (repo.existsByTenantCodeAndTenantIdNot(in.tenantCode, id))
            throw new BusinessException(HttpStatus.CONFLICT, "Tenant code '" + in.tenantCode + "' already exists");
        e.tenantCode = in.tenantCode;
        e.fullName = in.fullName;
        e.phone = in.phone;
        e.email = in.email;
        e.currentAddress = in.currentAddress;
        return repo.save(e);
    }

    public void delete(Long id) {
        Tenant e = findById(id);
        if (leaseRepo.existsByTenant_TenantId(id) || requestRepo.existsByTenant_TenantId(id))
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Tenant has lease or maintenance history and cannot be deleted");
        repo.delete(e);
    }
}
