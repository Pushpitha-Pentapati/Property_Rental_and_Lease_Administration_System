import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgClass } from '@angular/common';
import { AbstractControl } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

/* ---------- Navigation bar ---------- */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark">
      <div class="container">
        <a class="navbar-brand" routerLink="/">Property Admin</a>
        <button class="navbar-toggler" type="button" (click)="open = !open"><span class="navbar-toggler-icon"></span></button>
        <div class="navbar-collapse" [class.collapse]="!open">
          <div class="navbar-nav">
            @for (l of links; track l.path) {
              <a class="nav-link" [routerLink]="l.path" routerLinkActive="active"
                 [routerLinkActiveOptions]="{ exact: l.path === '/' }">{{ l.label }}</a>
            }
          </div>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  open = false;
  links = [
    { path: '/', label: 'Dashboard' },
    { path: '/properties', label: 'Properties' },
    { path: '/units', label: 'Units' },
    { path: '/tenants', label: 'Tenants' },
    { path: '/leases', label: 'Leases' },
    { path: '/maintenance', label: 'Maintenance' }
  ];
}

/* ---------- Status indicator ---------- */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [NgClass],
  template: `<span class="badge" [ngClass]="cssClass">{{ value }}</span>`
})
export class StatusBadgeComponent {
  @Input() value = '';
  private map: Record<string, string> = {
    Vacant: 'text-bg-success', Occupied: 'text-bg-primary',
    Active: 'text-bg-success', Inactive: 'text-bg-secondary',
    Expired: 'text-bg-secondary', Cancelled: 'text-bg-danger',
    Open: 'text-bg-danger', Assigned: 'text-bg-warning', 'In Progress': 'text-bg-info', Resolved: 'text-bg-success',
    High: 'text-bg-danger', Medium: 'text-bg-warning', Low: 'text-bg-secondary'
  };
  get cssClass(): string { return this.map[this.value] ?? 'text-bg-light'; }
}

/* ---------- Confirmation dialog ---------- */
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop fade show"></div>
      <div class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">{{ title }}</h5></div>
          <div class="modal-body">{{ message }}</div>
          <div class="modal-footer">
            <button class="btn btn-secondary" (click)="cancelled.emit()">No, go back</button>
            <button class="btn btn-danger" (click)="confirmed.emit()">{{ confirmText }}</button>
          </div>
        </div></div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  @Input() open = false;
  @Input() title = 'Please confirm';
  @Input() message = '';
  @Input() confirmText = 'Yes, continue';
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();
}

/* ---------- Details dialog ---------- */
export interface DetailRow { label: string; value: any; }

@Component({
  selector: 'app-detail-modal',
  standalone: true,
  template: `
    @if (open) {
      <div class="modal-backdrop fade show"></div>
      <div class="modal fade show d-block" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered"><div class="modal-content">
          <div class="modal-header"><h5 class="modal-title">{{ title }}</h5></div>
          <div class="modal-body">
            <dl class="row mb-0">
              @for (r of rows; track r.label) {
                <dt class="col-sm-5">{{ r.label }}</dt><dd class="col-sm-7">{{ r.value ?? '-' }}</dd>
              }
            </dl>
          </div>
          <div class="modal-footer"><button class="btn btn-primary" (click)="closed.emit()">Close</button></div>
        </div></div>
      </div>
    }
  `
})
export class DetailModalComponent {
  @Input() open = false;
  @Input() title = 'Details';
  @Input() rows: DetailRow[] = [];
  @Output() closed = new EventEmitter<void>();
}

/* ---------- Field-level validation message ---------- */
@Component({
  selector: 'app-field-error',
  standalone: true,
  template: `
    @if (control && control.invalid && (control.touched || control.dirty)) {
      <div class="text-danger small mt-1">{{ message }}</div>
    }
  `
})
export class FieldErrorComponent {
  @Input() control: AbstractControl | null = null;
  @Input() label = 'This field';

  get message(): string {
    const e = this.control?.errors;
    if (!e) return '';
    if (e['required']) return `${this.label} is required`;
    if (e['maxlength']) return `${this.label} can be at most ${e['maxlength'].requiredLength} characters`;
    if (e['minlength']) return `${this.label} needs at least ${e['minlength'].requiredLength} characters`;
    if (e['email']) return 'Enter a valid email address';
    if (e['pattern']) return `${this.label} has an invalid format`;
    if (e['min']) return `${this.label} must be at least ${e['min'].min}`;
    if (e['max']) return `${this.label} must be at most ${e['max'].max}`;
    return `${this.label} is invalid`;
  }
}
