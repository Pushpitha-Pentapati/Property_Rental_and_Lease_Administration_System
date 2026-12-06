package com.example.propertyadmin.controller;

import com.example.propertyadmin.model.Tenant;
import com.example.propertyadmin.service.TenantService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tenants")
public class TenantController {
    private final TenantService service;

    public TenantController(TenantService service) { this.service = service; }

    @GetMapping
    public List<Tenant> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public Tenant getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Tenant> create(@Valid @RequestBody Tenant body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Tenant update(@PathVariable Long id, @Valid @RequestBody Tenant body) { return service.update(id, body); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
