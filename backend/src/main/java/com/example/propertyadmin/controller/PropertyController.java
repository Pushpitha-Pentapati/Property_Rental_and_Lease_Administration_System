package com.example.propertyadmin.controller;

import com.example.propertyadmin.model.Property;
import com.example.propertyadmin.service.PropertyService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/properties")
public class PropertyController {
    private final PropertyService service;

    public PropertyController(PropertyService service) { this.service = service; }

    @GetMapping
    public List<Property> getAll() { return service.findAll(); }

    @GetMapping("/{id}")
    public Property getById(@PathVariable Long id) { return service.findById(id); }

    @PostMapping
    public ResponseEntity<Property> create(@Valid @RequestBody Property body) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(body));
    }

    @PutMapping("/{id}")
    public Property update(@PathVariable Long id, @Valid @RequestBody Property body) { return service.update(id, body); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
