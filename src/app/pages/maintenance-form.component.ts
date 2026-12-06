import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MaintenanceRequest, RentalUnit, Tenant } from '../models';
import { MaintenanceService, TenantService, UnitService, errMsg } from '../services';
import { FieldErrorComponent } from '../shared/shared.components';

const FLOW = ['Open', 'Assigned', 'In Progress', 'Resolved'];

@Component({
  selector: 'app-maintenance-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="mb-3">{{ id ? 'Update' : 'New' }} maintenance request</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" class="table-card p-4">
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">Unit</label>
          <select class="form-select" formControlName="unitId">
            <option [ngValue]="null">Select unit</option>
            @for (u of units; track u.unitId) { <option [ngValue]="u.unitId">{{ u.property.propertyName }} / {{ u.unitNumber }}</option> }
          </select>
          <app-field-error [control]="form.get('unitId')" label="Unit" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Reported by (tenant)</label>
          <select class="form-select" formControlName="tenantId">
            <option [ngValue]="null">Select tenant</option>
            @for (t of tenants; track t.tenantId) { <option [ngValue]="t.tenantId">{{ t.fullName }} ({{ t.tenantCode }})</option> }
          </select>
          <app-field-error [control]="form.get('tenantId')" label="Tenant" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Request date</label>
          <input class="form-control" type="date" formControlName="requestDate">
        </div>
        <div class="col-md-4">
          <label class="form-label">Issue category</label>
          <select class="form-select" formControlName="issueCategory">
            <option value="">Select category</option>
            @for (c of categories; track c) { <option [value]="c">{{ c }}</option> }
          </select>
          <app-field-error [control]="form.get('issueCategory')" label="Category" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Priority</label>
          <select class="form-select" formControlName="priority">
            <option value="">Select priority</option>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
          <app-field-error [control]="form.get('priority')" label="Priority" />
        </div>
        <div class="col-12">
          <label class="form-label">Description</label>
          <textarea class="form-control" rows="3" formControlName="description"></textarea>
          <app-field-error [control]="form.get('description')" label="Description" />
        </div>
        @if (id) {
          <div class="col-md-4">
            <label class="form-label">Status</label>
            <select class="form-select" formControlName="status">
              @for (s of statusOptions; track s) { <option [value]="s">{{ s }}</option> }
            </select>
            <div class="form-text">A request moves one step at a time.</div>
          </div>
          <div class="col-md-8">
            <label class="form-label">Resolution notes</label>
            <textarea class="form-control" rows="2" formControlName="resolutionNotes"></textarea>
            <app-field-error [control]="form.get('resolutionNotes')" label="Resolution notes" />
            <div class="form-text">Required when the status is Resolved.</div>
          </div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        <a class="btn btn-outline-secondary" routerLink="/maintenance">Cancel</a>
      </div>
    </form>
  `
})
export class MaintenanceFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(MaintenanceService);
  private unitSvc = inject(UnitService);
  private tenantSvc = inject(TenantService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  error = '';
  saving = false;
  units: RentalUnit[] = [];
  tenants: Tenant[] = [];
  statusOptions: string[] = ['Open'];
  categories = ['Plumbing', 'Electrical', 'Appliance', 'Structural', 'Cleaning', 'Other'];

  form = this.fb.group({
    unitId: [null as number | null, [Validators.required]],
    tenantId: [null as number | null, [Validators.required]],
    requestDate: [new Date().toISOString().substring(0, 10)],
    issueCategory: ['', [Validators.required]],
    priority: ['', [Validators.required]],
    description: ['', [Validators.required, Validators.maxLength(500)]],
    status: ['Open'],
    resolutionNotes: ['', [Validators.maxLength(500)]]
  });

  ngOnInit(): void {
    this.unitSvc.getAll().subscribe({ next: d => this.units = d, error: e => this.error = errMsg(e) });
    this.tenantSvc.getAll().subscribe({ next: d => this.tenants = d, error: e => this.error = errMsg(e) });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.svc.getById(this.id).subscribe({
        next: r => {
          const i = FLOW.indexOf(r.status || 'Open');
          this.statusOptions = FLOW.slice(i, i + 2);
          this.form.patchValue({ ...r, unitId: r.unit.unitId, tenantId: r.tenant.tenantId });
        },
        error: e => this.error = errMsg(e)
      });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    if (this.id && v.status === 'Resolved' && !v.resolutionNotes?.trim()) {
      this.error = 'Resolution notes are required to resolve a request';
      return;
    }
    this.saving = true;
    this.error = '';
    const body = {
      unit: { unitId: v.unitId },
      tenant: { tenantId: v.tenantId },
      requestDate: v.requestDate,
      issueCategory: v.issueCategory,
      priority: v.priority,
      description: v.description,
      status: v.status,
      resolutionNotes: v.resolutionNotes
    } as MaintenanceRequest;
    const req = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/maintenance']),
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
