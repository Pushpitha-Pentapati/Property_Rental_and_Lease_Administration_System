import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MaintenanceRequest } from '../models';
import { MaintenanceService, errMsg } from '../services';
import { ConfirmDialogComponent, DetailModalComponent, DetailRow, StatusBadgeComponent } from '../shared/shared.components';

const FLOW = ['Open', 'Assigned', 'In Progress', 'Resolved'];

@Component({
  selector: 'app-maintenance-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent, DetailModalComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Maintenance request queue</h3>
      <a class="btn btn-primary" routerLink="/maintenance/new">+ New request</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-8"><input class="form-control" placeholder="Search by unit, tenant, category or description" [(ngModel)]="search"></div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="statusFilter">
          <option value="">All statuses</option>
          @for (s of flow; track s) { <option>{{ s }}</option> }
        </select>
      </div>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }

    <div class="table-card table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>#</th><th>Property / Unit</th><th>Tenant</th><th>Date</th><th>Category</th><th>Priority</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (r of filtered(); track r.requestId) {
            <tr>
              <td>{{ r.requestId }}</td>
              <td>{{ r.unit.property?.propertyName }} / {{ r.unit.unitNumber }}</td>
              <td>{{ r.tenant.fullName }}</td>
              <td>{{ r.requestDate | date:'dd MMM yyyy' }}</td>
              <td>{{ r.issueCategory }}</td>
              <td><app-status-badge [value]="r.priority" /></td>
              <td><app-status-badge [value]="r.status" /></td>
              <td class="text-end text-nowrap">
                @if (r.status !== 'Resolved') {
                  <button class="btn btn-sm btn-success me-1" (click)="advance(r)">{{ nextLabel(r) }}</button>
                }
                <button class="btn btn-sm btn-outline-secondary me-1" (click)="view(r)">View</button>
                @if (r.status !== 'Resolved') {
                  <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/maintenance', r.requestId, 'edit']">Edit</a>
                }
                @if (r.status === 'Open') {
                  <button class="btn btn-sm btn-outline-danger" (click)="toDelete = r">Delete</button>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="text-center text-muted py-4">No maintenance requests found.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete request" confirmText="Yes, delete"
      [message]="'Delete maintenance request #' + (toDelete?.requestId || '') + '?'"
      (confirmed)="doDelete()" (cancelled)="toDelete = null" />
    <app-detail-modal [open]="!!selected" title="Maintenance request" [rows]="rows" (closed)="selected = null" />
  `
})
export class MaintenanceListComponent implements OnInit {
  private svc = inject(MaintenanceService);
  private router = inject(Router);
  flow = FLOW;
  items: MaintenanceRequest[] = [];
  search = '';
  statusFilter = '';
  loading = true;
  error = '';
  toDelete: MaintenanceRequest | null = null;
  selected: MaintenanceRequest | null = null;
  rows: DetailRow[] = [];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  filtered(): MaintenanceRequest[] {
    const q = this.search.toLowerCase();
    return this.items.filter(r =>
      (!this.statusFilter || r.status === this.statusFilter) &&
      [r.unit.unitNumber, r.unit.property?.propertyName, r.tenant.fullName, r.issueCategory, r.description]
        .join(' ').toLowerCase().includes(q));
  }

  nextLabel(r: MaintenanceRequest): string {
    const next = FLOW[FLOW.indexOf(r.status!) + 1];
    return next === 'Resolved' ? 'Resolve' : 'Move to ' + next;
  }

  /** Moves a request one step forward. Resolving needs notes, so that opens the edit form. */
  advance(r: MaintenanceRequest): void {
    const next = FLOW[FLOW.indexOf(r.status!) + 1];
    if (next === 'Resolved') { this.router.navigate(['/maintenance', r.requestId, 'edit']); return; }
    this.error = '';
    this.svc.update(r.requestId!, { ...r, status: next }).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }

  view(r: MaintenanceRequest): void {
    this.selected = r;
    this.rows = [
      { label: 'Request ID', value: r.requestId }, { label: 'Property', value: r.unit.property?.propertyName },
      { label: 'Unit', value: r.unit.unitNumber }, { label: 'Reported by', value: r.tenant.fullName },
      { label: 'Request date', value: r.requestDate }, { label: 'Category', value: r.issueCategory },
      { label: 'Description', value: r.description }, { label: 'Priority', value: r.priority },
      { label: 'Status', value: r.status }, { label: 'Resolution notes', value: r.resolutionNotes }
    ];
  }

  doDelete(): void {
    const r = this.toDelete;
    this.toDelete = null;
    if (!r) return;
    this.error = '';
    this.svc.delete(r.requestId!).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }
}
