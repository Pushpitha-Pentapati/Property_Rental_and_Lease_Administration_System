package com.example.propertyadmin.service;

import com.example.propertyadmin.exception.BusinessException;
import com.example.propertyadmin.exception.NotFoundException;
import com.example.propertyadmin.model.MaintenanceRequest;
import com.example.propertyadmin.repository.MaintenanceRequestRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class MaintenanceRequestService {
    private static final List<String> FLOW = List.of("Open", "Assigned", "In Progress", "Resolved");

    private final MaintenanceRequestRepository repo;
    private final RefResolver refs;

    public MaintenanceRequestService(MaintenanceRequestRepository repo, RefResolver refs) {
        this.repo = repo;
        this.refs = refs;
    }

    public List<MaintenanceRequest> findAll() { return repo.findAll(); }

    public MaintenanceRequest findById(Long id) {
        return repo.findById(id).orElseThrow(() -> new NotFoundException("Maintenance request " + id + " not found"));
    }

    public MaintenanceRequest create(MaintenanceRequest m) {
        m.requestId = null;
        m.unit = refs.unit(m.unit);
        m.tenant = refs.tenant(m.tenant);
        m.status = "Open";
        m.resolutionNotes = null;
        if (m.requestDate == null) m.requestDate = LocalDate.now();
        return repo.save(m);
    }

    public MaintenanceRequest update(Long id, MaintenanceRequest in) {
        MaintenanceRequest e = findById(id);
        if ("Resolved".equals(e.status))
            throw new BusinessException(HttpStatus.CONFLICT, "Resolved requests cannot be edited");

        String next = in.status == null ? e.status : in.status;
        int from = FLOW.indexOf(e.status);
        int to = FLOW.indexOf(next);
        if (to < 0) throw new BusinessException(HttpStatus.BAD_REQUEST, "Invalid status");
        if (to < from || to > from + 1)
            throw new BusinessException(HttpStatus.CONFLICT,
                    "Status must move one step at a time: Open > Assigned > In Progress > Resolved");
        if ("Resolved".equals(next) && (in.resolutionNotes == null || in.resolutionNotes.isBlank()))
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Resolution notes are required to resolve a request");

        e.unit = refs.unit(in.unit);
        e.tenant = refs.tenant(in.tenant);
        if (in.requestDate != null) e.requestDate = in.requestDate;
        e.issueCategory = in.issueCategory;
        e.description = in.description;
        e.priority = in.priority;
        e.status = next;
        e.resolutionNotes = in.resolutionNotes;
        return repo.save(e);
    }

    public void delete(Long id) {
        MaintenanceRequest e = findById(id);
        if (!"Open".equals(e.status))
            throw new BusinessException(HttpStatus.CONFLICT, "Only requests that are still Open can be deleted");
        repo.delete(e);
    }
}
