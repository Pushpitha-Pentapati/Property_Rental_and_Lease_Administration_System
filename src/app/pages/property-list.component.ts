import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Property } from '../models';
import { PropertyService, errMsg } from '../services';
import { ConfirmDialogComponent, DetailModalComponent, DetailRow, StatusBadgeComponent } from '../shared/shared.components';

@Component({
  selector: 'app-property-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent, DetailModalComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h3 class="mb-0">Properties</h3>
      <a class="btn btn-primary" routerLink="/properties/new">+ Add property</a>
    </div>
    <input class="form-control mb-3" placeholder="Search by code, name, city or manager" [(ngModel)]="search">
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }

    <div class="table-card table-responsive">
      <table class="table table-hover align-middle mb-0">
        <thead><tr><th>Code</th><th>Name</th><th>Type</th><th>City</th><th>Manager</th><th>Status</th><th class="text-end">Actions</th></tr></thead>
        <tbody>
          @for (p of filtered(); track p.propertyId) {
            <tr>
              <td>{{ p.propertyCode }}</td><td>{{ p.propertyName }}</td><td>{{ p.propertyType }}</td>
              <td>{{ p.city }}</td><td>{{ p.managerName }}</td>
              <td><app-status-badge [value]="p.active ? 'Active' : 'Inactive'" /></td>
              <td class="text-end text-nowrap">
                <button class="btn btn-sm btn-outline-secondary me-1" (click)="view(p)">View</button>
                <a class="btn btn-sm btn-outline-primary me-1" [routerLink]="['/properties', p.propertyId, 'edit']">Edit</a>
                <button class="btn btn-sm btn-outline-danger" (click)="toDelete = p">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="text-center text-muted py-4">No properties found.</td></tr>
          }
        </tbody>
      </table>
    </div>

    <app-confirm-dialog [open]="!!toDelete" title="Delete property" confirmText="Yes, delete"
      [message]="'Delete ' + (toDelete?.propertyName || '') + '? This cannot be undone.'"
      (confirmed)="doDelete()" (cancelled)="toDelete = null" />
    <app-detail-modal [open]="!!selected" title="Property details" [rows]="rows" (closed)="selected = null" />
  `
})
export class PropertyListComponent implements OnInit {
  private svc = inject(PropertyService);
  items: Property[] = [];
  search = '';
  loading = true;
  error = '';
  toDelete: Property | null = null;
  selected: Property | null = null;
  rows: DetailRow[] = [];

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.svc.getAll().subscribe({
      next: d => { this.items = d; this.loading = false; },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  filtered(): Property[] {
    const q = this.search.toLowerCase();
    return this.items.filter(p =>
      [p.propertyCode, p.propertyName, p.city, p.managerName].join(' ').toLowerCase().includes(q));
  }

  view(p: Property): void {
    this.selected = p;
    this.rows = [
      { label: 'Property ID', value: p.propertyId }, { label: 'Code', value: p.propertyCode },
      { label: 'Name', value: p.propertyName }, { label: 'Type', value: p.propertyType },
      { label: 'Address', value: p.address }, { label: 'City', value: p.city },
      { label: 'Manager', value: p.managerName }, { label: 'Status', value: p.active ? 'Active' : 'Inactive' }
    ];
  }

  doDelete(): void {
    const p = this.toDelete;
    this.toDelete = null;
    if (!p) return;
    this.error = '';
    this.svc.delete(p.propertyId!).subscribe({ next: () => this.load(), error: e => this.error = errMsg(e) });
  }
}
