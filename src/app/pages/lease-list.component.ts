import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Lease } from '../models';
import { LeaseService, errMsg } from '../services';
import { ConfirmDialogComponent, DetailModalComponent, DetailRow, StatusBadgeComponent } from '../shared/shared.components';

@Component({
  selector: 'app-lease-list',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent, DetailModalComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Leases</h3>
      <a class="btn btn-primary" routerLink="/leases/new">+ Create lease</a>
    </div>
    <div class="row g-2 mb-3">
      <div class="col-md-8"><input class="form-control" placeholder="Search by lease number, tenant, unit or property" [(ngModel)]="search"></div>
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="statusFilter">
          <option value="">All statuses</option><option>Active</option><option>Expired</option><option>Cancelled</option>
        </select>
      </div>
    </div>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }

    <div class="table-card table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Lease</th><th>Property / Unit</th><th>Tenant</th><th>Start</th><th>End</th><th>Rent</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (l of filtered(); track l.leaseId) {
            <tr>
              <td>{{ l.leaseNumber }}</td>
              <td>{{ l.unit.property?.propertyName }} / {{ l.unit.unitNumber }}</td>
              <td>{{ l.tenant.fullName }}</td>
              <td>{{ l.startDate | date:'dd MMM yyyy' }}</td><td>{{ l.endDate | date:'dd MMM yyyy' }}</td>
              <td>{{ l.monthlyRent | currency:'INR':'symbol':'1.0-0' }}</td>
              <td><app-status-badge [value]="l.leaseStatus" /></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-secondary me-1" (click)="view(l)">View</button>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/leases', l.leaseId, 'edit']">Edit</a>
                @if (l.leaseStatus === 'Active') {
                  <button class="btn btn-sm btn-outline-danger" (click)="toCancel = l">Cancel lease</button>
                }
              </td>
            </tr>
          } @empty {
            <tr><td colspan="8" class="text-center text-muted py-4">No leases found.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [open]="!!toCancel" title="Cancel lease" confirmText="Yes, cancel lease"
      [message]="'Cancel lease ' + (toCancel?.leaseNumber || '') + '? The unit will become vacant.'"
      (confirmed)="doCancel()" (cancelled)="toCancel = null" />
    <app-detail-modal [open]="!!selected" title="Lease details" [rows]="rows" (closed)="selected = null" />
  `
})
export class LeaseListComponent implements OnInit {
  private svc = inject(LeaseService);
  items: Lease[] = [];
  search = '';
  statusFilter = '';
  loading = true;
  error = '';
  toCancel: Lease | null = null;
  selected: Lease | null = null;
  rows: DetailRow[] = [];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  filtered(): Lease[] {
    const q = this.search.toLowerCase();
    return this.items.filter(l =>
      (!this.statusFilter || l.leaseStatus === this.statusFilter) &&
      [l.leaseNumber, l.tenant.fullName, l.unit.unitNumber, l.unit.property?.propertyName].join(' ').toLowerCase().includes(q));
  }

  view(l: Lease): void {
    this.selected = l;
    this.rows = [
      { label: 'Lease ID', value: l.leaseId }, { label: 'Lease number', value: l.leaseNumber },
      { label: 'Property', value: l.unit.property?.propertyName }, { label: 'Unit', value: l.unit.unitNumber },
      { label: 'Tenant', value: l.tenant.fullName }, { label: 'Start date', value: l.startDate },
      { label: 'End date', value: l.endDate }, { label: 'Monthly rent', value: l.monthlyRent },
      { label: 'Deposit', value: l.depositAmount }, { label: 'Status', value: l.leaseStatus }
    ];
  }

  doCancel(): void {
    const l = this.toCancel;
    this.toCancel = null;
    if (!l) return;
    this.error = '';
    this.svc.delete(l.leaseId!).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }
}
