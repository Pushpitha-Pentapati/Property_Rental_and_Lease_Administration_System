import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { RentalUnit } from '../models';
import { UnitService, errMsg } from '../services';
import { ConfirmDialogComponent, DetailModalComponent, DetailRow, StatusBadgeComponent } from '../shared/shared.components';

@Component({
  selector: 'app-unit-list',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent, DetailModalComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Rental units</h3>
      <a class="btn btn-primary" routerLink="/units/new">+ Add unit</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-8"><input class="form-control" placeholder="Search by unit number or property" [(ngModel)]="search"></div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="statusFilter">
          <option value="">All statuses</option><option>Vacant</option><option>Occupied</option>
        </select>
      </div>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }

    <div class="table-card table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Property</th><th>Unit</th><th>Floor</th><th>Bedrooms</th><th>Monthly rent</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (u of filtered(); track u.unitId) {
            <tr>
              <td>{{ u.property.propertyName }}</td><td>{{ u.unitNumber }}</td><td>{{ u.floor }}</td><td>{{ u.bedrooms }}</td>
              <td>{{ u.monthlyRent | currency:'INR':'symbol':'1.0-0' }}</td>
              <td><app-status-badge [value]="u.unitStatus" /></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-secondary me-1" (click)="view(u)">View</button>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/units', u.unitId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = u">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="text-center text-muted py-4">No units found.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete unit" confirmText="Yes, delete"
      [message]="'Delete unit ' + (toDelete?.unitNumber || '') + '? Units with lease history cannot be deleted.'"
      (confirmed)="doDelete()" (cancelled)="toDelete = null" />
    <app-detail-modal [open]="!!selected" title="Unit details" [rows]="rows" (closed)="selected = null" />
  `
})
export class UnitListComponent implements OnInit {
  private svc = inject(UnitService);
  items: RentalUnit[] = [];
  search = '';
  statusFilter = '';
  loading = true;
  error = '';
  toDelete: RentalUnit | null = null;
  selected: RentalUnit | null = null;
  rows: DetailRow[] = [];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  filtered(): RentalUnit[] {
    const q = this.search.toLowerCase();
    return this.items.filter(u =>
      (!this.statusFilter || u.unitStatus === this.statusFilter) &&
      [u.unitNumber, u.property.propertyName].join(' ').toLowerCase().includes(q));
  }

  view(u: RentalUnit): void {
    this.selected = u;
    this.rows = [
      { label: 'Unit ID', value: u.unitId }, { label: 'Property', value: u.property.propertyName },
      { label: 'Unit number', value: u.unitNumber }, { label: 'Floor', value: u.floor },
      { label: 'Bedrooms', value: u.bedrooms }, { label: 'Monthly rent', value: u.monthlyRent },
      { label: 'Status', value: u.unitStatus }
    ];
  }

  doDelete(): void {
    const u = this.toDelete;
    this.toDelete = null;
    if (!u) return;
    this.error = '';
    this.svc.delete(u.unitId!).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }
}
