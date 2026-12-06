import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Property, RentalUnit } from '../models';
import { PropertyService, UnitService, errMsg } from '../services';
import { FieldErrorComponent, StatusBadgeComponent } from '../shared/shared.components';

@Component({
  selector: 'app-unit-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent, StatusBadgeComponent],
  template: `
    <h3 class="mb-3">{{ id ? 'Edit' : 'Add' }} rental unit</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" class="table-card p-4">
      <div class="row g-3">
        <div class="col-md-6">
          <label class="form-label">Property</label>
          <select class="form-select" formControlName="propertyId">
            <option [ngValue]="null">Select property</option>
            @for (p of properties; track p.propertyId) { <option [ngValue]="p.propertyId">{{ p.propertyName }} ({{ p.propertyCode }})</option> }
          </select>
          <app-field-error [control]="form.get('propertyId')" label="Property" />
        </div>
        <div class="col-md-6">
          <label class="form-label">Unit number</label>
          <input class="form-control" formControlName="unitNumber" placeholder="A-101">
          <app-field-error [control]="form.get('unitNumber')" label="Unit number" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Floor</label>
          <input class="form-control" type="number" formControlName="floor">
          <app-field-error [control]="form.get('floor')" label="Floor" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Bedrooms</label>
          <input class="form-control" type="number" formControlName="bedrooms">
          <app-field-error [control]="form.get('bedrooms')" label="Bedrooms" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Monthly rent (INR)</label>
          <input class="form-control" type="number" step="0.01" formControlName="monthlyRent">
          <app-field-error [control]="form.get('monthlyRent')" label="Monthly rent" />
        </div>
        @if (id && status) {
          <div class="col-12">
            <span class="me-2">Status:</span><app-status-badge [value]="status" />
            <span class="text-muted small ms-2">(set automatically from the unit's active lease)</span>
          </div>
        }
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        <a class="btn btn-outline-secondary" routerLink="/units">Cancel</a>
      </div>
    </form>
  `
})
export class UnitFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(UnitService);
  private propertySvc = inject(PropertyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  error = '';
  saving = false;
  status = '';
  properties: Property[] = [];

  form = this.fb.group({
    propertyId: [null as number | null, [Validators.required]],
    unitNumber: ['', [Validators.required, Validators.maxLength(20)]],
    floor: [null as number | null, [Validators.required, Validators.min(0), Validators.max(200)]],
    bedrooms: [null as number | null, [Validators.required, Validators.min(0), Validators.max(20)]],
    monthlyRent: [null as number | null, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit(): void {
    this.propertySvc.getAll().subscribe({ next: d => this.properties = d, error: e => this.error = errMsg(e) });
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.svc.getById(this.id).subscribe({
        next: u => { this.form.patchValue({ ...u, propertyId: u.property.propertyId }); this.status = u.unitStatus || ''; },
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
      property: { propertyId: v.propertyId },
      unitNumber: v.unitNumber, floor: v.floor, bedrooms: v.bedrooms, monthlyRent: v.monthlyRent
    } as RentalUnit;
    const req = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/units']),
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
