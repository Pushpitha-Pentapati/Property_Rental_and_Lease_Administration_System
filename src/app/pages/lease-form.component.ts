import { Component, OnInit, inject } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Lease, RentalUnit, Tenant } from '../models';
import { LeaseService, TenantService, UnitService, errMsg } from '../services';
import { FieldErrorComponent } from '../shared/shared.components';

function dateOrder(group: AbstractControl): ValidationErrors | null {
  const s = group.get('startDate')?.value;
  const e = group.get('endDate')?.value;
  return s && e && e <= s ? { dateOrder: true } : null;
}

@Component({
  selector: 'app-lease-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="mb-3">{{ id ? 'Edit' : 'Create' }} lease</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" class="table-card p-4">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Lease number</label>
          <input class="form-control" formControlName="leaseNumber" placeholder="L-2027-001">
          <app-field-error [control]="form.get('leaseNumber')" label="Lease number" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Unit</label>
          <select class="form-select" formControlName="unitId">
            <option [ngValue]="null">Select unit</option>
            @for (u of units; track u.unitId) {
              <option [ngValue]="u.unitId">{{ u.property.propertyName }} / {{ u.unitNumber }} ({{ u.unitStatus }})</option>
            }
          </select>
          <app-field-error [control]="form.get('unitId')" label="Unit" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Tenant</label>
          <select class="form-select" formControlName="tenantId">
            <option [ngValue]="null">Select tenant</option>
            @for (t of tenants; track t.tenantId) { <option [ngValue]="t.tenantId">{{ t.fullName }} ({{ t.tenantCode }})</option> }
          </select>
          <app-field-error [control]="form.get('tenantId')" label="Tenant" />
        </div>
        <div class="col-md-3">
          <label class="form-label">Start date</label>
          <input class="form-control" type="date" formControlName="startDate">
          <app-field-error [control]="form.get('startDate')" label="Start date" />
        </div>
        <div class="col-md-3">
          <label class="form-label">End date</label>
          <input class="form-control" type="date" formControlName="endDate">
          <app-field-error [control]="form.get('endDate')" label="End date" />
          @if (form.errors?.['dateOrder'] && form.get('endDate')?.touched) {
            <div class="text-danger small mt-1">End date must be after start date</div>
          }
        </div>
        <div class="col-md-3">
          <label class="form-label">Monthly rent (INR)</label>
          <input class="form-control" type="number" step="0.01" formControlName="monthlyRent">
          <app-field-error [control]="form.get('monthlyRent')" label="Monthly rent" />
        </div>
        <div class="col-md-3">
          <label class="form-label">Deposit (INR)</label>
          <input class="form-control" type="number" step="0.01" formControlName="depositAmount">
          <app-field-error [control]="form.get('depositAmount')" label="Deposit" />
        </div>
        @if (id) {
          <div class="col-md-4">
            <label class="form-label">Lease status</label>
            <select class="form-select" formControlName="leaseStatus">
              <option>Active</option><option>Expired</option><option>Cancelled</option>
            </select>
          </div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        <a class="btn btn-outline-secondary" routerLink="/leases">Cancel</a>
      </div>
    </form>
  `
})
export class LeaseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(LeaseService);
  private unitSvc = inject(UnitService);
  private tenantSvc = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  error = '';
  saving = false;
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];

  form = this.fb.group({
    leaseNumber: ['', [Validators.required, Validators.maxLength(30)]],
    unitId: [null as number | null, [Validators.required]],
    tenantId: [null as number | null, [Validators.required]],
    startDate: ['', [Validators.required]],
    endDate: ['', [Validators.required]],
    monthlyRent: [null as number | null, [Validators.required, Validators.min(0.01)]],
    depositAmount: [0, [Validators.required, Validators.min(0)]],
    leaseStatus: ['Active']
  }, { validators: dateOrder });

  ngOnInit(): void {
    this.unitSvc.getAll().subscribe({ next: d => this.units = d, error: e => this.error = errMsg(e) });
    this.tenantSvc.getAll().subscribe({ next: d => this.tenants = d, error: e => this.error = errMsg(e) });

    // When creating a lease, pre-fill the rent from the chosen unit
    this.form.get('unitId')!.valueChanges.subscribe(uid => {
      if (this.id) return;
      const u = this.units.find(x => x.unitId === uid);
      if (u) this.form.patchValue({ monthlyRent: u.monthlyRent });
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.svc.getById(this.id).subscribe({
        next: l => this.form.patchValue({ ...l, unitId: l.unit.unitId, tenantId: l.tenant.tenantId }),
        error: e => this.error = errMsg(e)
      });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.error = '';
    const v = this.form.getRawValue();
    const body = {
      leaseNumber: v.leaseNumber,
      unit: { unitId: v.unitId },
      tenant: { tenantId: v.tenantId },
      startDate: v.startDate, endDate: v.endDate,
      monthlyRent: v.monthlyRent, depositAmount: v.depositAmount,
      leaseStatus: v.leaseStatus
    } as Lease;
    const req = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/leases']),
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
