package com.example.propertyadmin.controller;

import com.example.propertyadmin.model.MaintenanceRequest;
import com.example.propertyadmin.service.MaintenanceRequestService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/maintenance-requests")
public class MaintenanceRequestController {
    private final MaintenanceRequestService service;

    public MaintenanceRequestController(MaintenanceRequestService service) { this.service = service; }

    @GetMapping
    public List<MaintenanceRequest> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public MaintenanceRequest getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<MaintenanceRequest> create(@Valid @RequestBody MaintenanceRequest body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public MaintenanceRequest update(@PathVariable Long id, @Valid @RequestBody MaintenanceRequest body) { return service.update(id, body); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
