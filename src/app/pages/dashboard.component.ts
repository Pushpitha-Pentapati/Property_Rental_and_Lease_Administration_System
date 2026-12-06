import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardSummary } from '../models';
import { DashboardService, errMsg } from '../services';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink],
  template: `
    <h3 class="mb-3">Portfolio dashboard</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    @if (loading) { <div class="text-muted">Loading...</div> }
    @if (data) {
      <div class="row g-3 mb-4">
        @for (c of cards; track c.label) {
          <div class="col-6 col-md-3">
            <div class="card text-bg-{{ c.cls }} h-100"><div class="card-body">
              <div class="fs-1 fw-bold">{{ c.value }}</div><div>{{ c.label }}</div>
            </div></div>
          </div>
        }
      </div>

      <div class="table-card p-3">
        <div class="d-flex justify-content-between align-items-center mb-2">
          <h5 class="mb-0">Leases expiring in the next 30 days</h5>
          <a class="btn btn-sm btn-outline-primary" routerLink="/leases">All leases</a>
        </div>
        @if (data.expiringLeases.length === 0) {
          <div class="text-muted">No active leases are expiring soon.</div>
        } @else {
          <div class="table-responsive">
          <table class="table table-sm align-middle mb-0">
            <thead><tr><th>Lease</th><th>Unit</th><th>Tenant</th><th>Ends</th><th>Days left</th></tr></thead>
            <tbody>
              @for (l of data.expiringLeases; track l.leaseId) {
                <tr>
                  <td>{{ l.leaseNumber }}</td>
                  <td>{{ l.unit.property?.propertyName }} / {{ l.unit.unitNumber }}</td>
                  <td>{{ l.tenant.fullName }}</td>
                  <td>{{ l.endDate | date:'dd MMM yyyy' }}</td>
                  <td><span class="badge text-bg-warning">{{ daysLeft(l.endDate) }}</span></td>
                </tr>
              }
            </tbody>
          </table>
          </div>
        }
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);
  data: DashboardSummary | null = null;
  cards: { label: string; value: number; cls: string }[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.svc.getSummary().subscribe({
      next: d => {
        this.data = d;
        this.cards = [
          { label: 'Properties', value: d.totalProperties, cls: 'dark' },
          { label: 'Total units', value: d.totalUnits, cls: 'secondary' },
          { label: 'Occupied units', value: d.occupiedUnits, cls: 'primary' },
          { label: 'Vacant units', value: d.vacantUnits, cls: 'success' },
          { label: 'Active leases', value: d.activeLeases, cls: 'info' },
          { label: 'Expiring in 30 days', value: d.expiringSoon, cls: 'warning' },
          { label: 'Open maintenance requests', value: d.openRequests, cls: 'danger' }
        ];
        this.loading = false;
      },
      error: e => { this.error = errMsg(e); this.loading = false; }
    });
  }

  daysLeft(end: string): number {
    return Math.ceil((new Date(end).getTime() - Date.now()) / 86400000);
  }
}
