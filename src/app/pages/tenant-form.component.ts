import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Tenant } from '../models';
import { TenantService, errMsg } from '../services';
import { FieldErrorComponent } from '../shared/shared.components';

@Component({
  selector: 'app-tenant-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="mb-3">{{ id ? 'Edit' : 'Register' }} tenant</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" class="table-card p-4">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Tenant code</label>
          <input class="form-control" formControlName="tenantCode" placeholder="TN-004">
          <app-field-error [control]="form.get('tenantCode')" label="Tenant code" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Full name</label>
          <input class="form-control" formControlName="fullName">
          <app-field-error [control]="form.get('fullName')" label="Full name" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Phone</label>
          <input class="form-control" formControlName="phone" placeholder="9876543210">
          <app-field-error [control]="form.get('phone')" label="Phone" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Email</label>
          <input class="form-control" formControlName="email" placeholder="name@example.com">
          <app-field-error [control]="form.get('email')" label="Email" />
        </div>
        <div class="col-12">
          <label class="form-label">Current address</label>
          <input class="form-control" formControlName="currentAddress">
          <app-field-error [control]="form.get('currentAddress')" label="Current address" />
        </div>
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        <a class="btn btn-outline-secondary" routerLink="/tenants">Cancel</a>
      </div>
    </form>
  `
})
export class TenantFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  error = '';
  saving = false;

  form = this.fb.group({
    tenantCode: ['', [Validators.required, Validators.maxLength(20)]],
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    currentAddress: ['', [Validators.required, Validators.maxLength(200)]]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.svc.getById(this.id).subscribe({ next: t => this.form.patchValue(t), error: e => this.error = errMsg(e) });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.error = '';
    const body = this.form.getRawValue() as Tenant;
    const req = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/tenants']),
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
