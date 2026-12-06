package com.example.propertyadmin.config;

import com.example.propertyadmin.model.*;
import com.example.propertyadmin.repository.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/** Inserts a little demo data the first time the app starts on an empty database. */
@Component
public class DataSeeder implements CommandLineRunner {
    private final PropertyRepository propertyRepo;
    private final RentalUnitRepository unitRepo;
    private final TenantRepository tenantRepo;
    private final LeaseRepository leaseRepo;
    private final MaintenanceRequestRepository requestRepo;
    private final boolean enabled;

    public DataSeeder(PropertyRepository propertyRepo, RentalUnitRepository unitRepo, TenantRepository tenantRepo,
                      LeaseRepository leaseRepo, MaintenanceRequestRepository requestRepo,
                      @Value("${app.seed-sample-data:true}") boolean enabled) {
        this.propertyRepo = propertyRepo;
        this.unitRepo = unitRepo;
        this.tenantRepo = tenantRepo;
        this.leaseRepo = leaseRepo;
        this.requestRepo = requestRepo;
        this.enabled = enabled;
    }

    @Override
    public void run(String... args) {
        if (!enabled || propertyRepo.count() > 0) return;

        Property p1 = property("PR-001", "Lakeview Residency", "Apartment", "12 Lake Road, Indiranagar", "Bengaluru", "Anita Rao");
        Property p2 = property("PR-002", "Green Park Villas", "Villa", "45 Park Avenue, Whitefield", "Bengaluru", "Rahul Mehta");

        RentalUnit u1 = unit(p1, "A-101", 1, 2, "25000");
        RentalUnit u2 = unit(p1, "A-102", 1, 1, "18000");
        RentalUnit u3 = unit(p1, "B-201", 2, 3, "32000");
        RentalUnit u4 = unit(p2, "V-01", 0, 4, "55000");

        Tenant t1 = tenant("TN-001", "Priya Sharma", "9876543210", "priya@example.com", "22 MG Road, Mysuru");
        Tenant t2 = tenant("TN-002", "Arjun Nair", "9123456780", "arjun@example.com", "8 Beach Road, Kochi");
        tenant("TN-003", "Meera Iyer", "9988776655", "meera@example.com", "17 Temple Street, Chennai");

        LocalDate today = LocalDate.now();
        lease("L-2026-001", u1, t1, today.minusMonths(5), today.plusDays(20), "25000", "50000");
        lease("L-2026-002", u3, t2, today.minusMonths(2), today.plusMonths(10), "32000", "64000");

        request(u1, t1, "Plumbing", "Kitchen tap is leaking", "High", "Open");
        request(u3, t2, "Electrical", "Bedroom light keeps flickering", "Medium", "Assigned");
    }

    private Property property(String code, String name, String type, String address, String city, String manager) {
        Property p = new Property();
        p.propertyCode = code; p.propertyName = name; p.propertyType = type;
        p.address = address; p.city = city; p.managerName = manager; p.active = true;
        return propertyRepo.save(p);
    }

    private RentalUnit unit(Property p, String number, int floor, int bedrooms, String rent) {
        RentalUnit u = new RentalUnit();
        u.property = p; u.unitNumber = number; u.floor = floor; u.bedrooms = bedrooms;
        u.monthlyRent = new BigDecimal(rent); u.unitStatus = "Vacant";
        return unitRepo.save(u);
    }

    private Tenant tenant(String code, String name, String phone, String email, String address) {
        Tenant t = new Tenant();
        t.tenantCode = code; t.fullName = name; t.phone = phone; t.email = email; t.currentAddress = address;
        return tenantRepo.save(t);
    }

    private void lease(String number, RentalUnit u, Tenant t, LocalDate start, LocalDate end, String rent, String deposit) {
        Lease l = new Lease();
        l.leaseNumber = number; l.unit = u; l.tenant = t; l.startDate = start; l.endDate = end;
        l.monthlyRent = new BigDecimal(rent); l.depositAmount = new BigDecimal(deposit); l.leaseStatus = "Active";
        leaseRepo.save(l);
        u.unitStatus = "Occupied";
        unitRepo.save(u);
    }

    private void request(RentalUnit u, Tenant t, String category, String description, String priority, String status) {
        MaintenanceRequest m = new MaintenanceRequest();
        m.unit = u; m.tenant = t; m.requestDate = LocalDate.now().minusDays(2);
        m.issueCategory = category; m.description = description; m.priority = priority; m.status = status;
        requestRepo.save(m);
    }
}
