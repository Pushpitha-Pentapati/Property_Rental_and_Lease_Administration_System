import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Tenant } from '../models';
import { TenantService, errMsg } from '../services';
import { ConfirmDialogComponent, DetailModalComponent, DetailRow } from '../shared/shared.components';

@Component({
  selector: 'app-tenant-list',
  standalone: true,
  imports: [FormsModule, RouterLink, ConfirmDialogComponent, DetailModalComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Tenant directory</h3>
      <a class="btn btn-primary" routerLink="/tenants/new">+ Register tenant</a>
    </div>
    <input class="form-control mb-3" placeholder="Search by code, name, phone or email" [(ngModel)]="search">
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }

    <div class="table-card table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>Email</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (t of filtered(); track t.tenantId) {
            <tr>
              <td>{{ t.tenantCode }}</td><td>{{ t.fullName }}</td><td>{{ t.phone }}</td><td>{{ t.email }}</td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-secondary me-1" (click)="view(t)">View</button>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/tenants', t.tenantId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = t">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="5" class="text-center text-muted py-4">No tenants found.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete tenant" confirmText="Yes, delete"
      [message]="'Delete ' + (toDelete?.fullName || '') + '? Tenants with lease history cannot be deleted.'"
      (confirmed)="doDelete()" (cancelled)="toDelete = null" />
    <app-detail-modal [open]="!!selected" title="Tenant details" [rows]="rows" (closed)="selected = null" />
  `
})
export class TenantListComponent implements OnInit {
  private svc = inject(TenantService);
  items: Tenant[] = [];
  search = '';
  loading = true;
  error = '';
  toDelete: Tenant | null = null;
  selected: Tenant | null = null;
  rows: DetailRow[] = [];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  filtered(): Tenant[] {
    const q = this.search.toLowerCase();
    return this.items.filter(t => [t.tenantCode, t.fullName, t.phone, t.email].join(' ').toLowerCase().includes(q));
  }

  view(t: Tenant): void {
    this.selected = t;
    this.rows = [
      { label: 'Tenant ID', value: t.tenantId }, { label: 'Code', value: t.tenantCode },
      { label: 'Full name', value: t.fullName }, { label: 'Phone', value: t.phone },
      { label: 'Email', value: t.email }, { label: 'Current address', value: t.currentAddress }
    ];
  }

  doDelete(): void {
    const t = this.toDelete;
    this.toDelete = null;
    if (!t) return;
    this.error = '';
    this.svc.delete(t.tenantId!).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }
}
