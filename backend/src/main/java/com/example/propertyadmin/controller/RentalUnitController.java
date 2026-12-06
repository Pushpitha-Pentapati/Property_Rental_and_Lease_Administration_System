package com.example.propertyadmin.controller;

import com.example.propertyadmin.model.RentalUnit;
import com.example.propertyadmin.service.RentalUnitService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/units")
public class RentalUnitController {
    private final RentalUnitService service;

    public RentalUnitController(RentalUnitService service) { this.service = service; }

    @GetMapping
    public List<RentalUnit> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public RentalUnit getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<RentalUnit> create(@Valid @RequestBody RentalUnit body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public RentalUnit update(@PathVariable Long id, @Valid @RequestBody RentalUnit body) { return service.update(id, body); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
