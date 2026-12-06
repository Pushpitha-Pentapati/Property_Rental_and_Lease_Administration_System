package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.Property;
import com.example.propertyadmin.repository.PropertyRepository;
import com.example.propertyadmin.repository.RentalUnitRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PropertyService {
    private final PropertyRepository repo;
    private final RentalUnitRepository unitRepo;

    public PropertyService(PropertyRepository repo, RentalUnitRepository unitRepo) {
        this.repo = repo;
        this.unitRepo = unitRepo;
    }

    public List<Property> findAll() { return repo.findAll(); }

    public Property findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Property " + id + " not found"));
    }

    public Property create(Property p) {
        p.propertyId = null;
        if (repo.existsByPropertyCode(p.propertyCode))
            throw new BusinessException(HttpStatus.CONFLICT, "Property code '" + p.propertyCode + "' already exists");
        return repo.save(p);
    }

    public Property update(Long id, Property in) {
        Property e = findById(id);
        if (repo.existsByPropertyCodeAndPropertyIdNot(in.propertyCode, id))
            throw new BusinessException(HttpStatus.CONFLICT, "Property code '" + in.propertyCode + "' already exists");
        e.propertyCode = in.propertyCode;
        e.propertyName = in.propertyName;
        e.propertyType = in.propertyType;
        e.address = in.address;
        e.city = in.city;
        e.managerName = in.managerName;
        e.active = in.active;
        return repo.save(e);
    }

    public void delete(Long id) {
        Property e = findById(id);
        if (unitRepo.existsByProperty_PropertyId(id))
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Property has rental units and cannot be deleted. Mark it inactive instead.");
        repo.delete(e);
    }
}
