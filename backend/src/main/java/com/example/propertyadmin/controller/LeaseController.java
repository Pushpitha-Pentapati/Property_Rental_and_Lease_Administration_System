package com.example.propertyadmin.controller;

import com.example.propertyadmin.model.Lease;
import com.example.propertyadmin.service.LeaseService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/leases")
public class LeaseController {
    private final LeaseService service;

    public LeaseController(LeaseService service) { this.service = service; }

    @GetMapping
    public List<Lease> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public Lease getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Lease> create(@Valid @RequestBody Lease body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Lease update(@PathVariable Long id, @Valid @RequestBody Lease body) { return service.update(id, body); }

    /** Status-based delete: cancels the lease and frees the unit. Returns the cancelled lease. */
    @DeleteMapping("/{id}")
    public Lease cancel(@PathVariable Long id) { return service.cancel(id); }
}
