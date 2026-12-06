import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Property } from '../models';
import { PropertyService, errMsg } from '../services';
import { FieldErrorComponent } from '../shared/shared.components';

@Component({
  selector: 'app-property-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, FieldErrorComponent],
  template: `
    <h3 class="mb-3">{{ id ? 'Edit' : 'Add' }} property</h3>
    @if (error) { <div class="alert alert-danger">{{ error }}</div> }
    <form [formGroup]="form" (ngSubmit)="save()" class="table-card p-4">
      <div class="row g-3">
        <div class="col-md-4">
          <label class="form-label">Property code</label>
          <input class="form-control" formControlName="propertyCode" placeholder="PR-003">
          <app-field-error [control]="form.get('propertyCode')" label="Property code" />
        </div>
        <div class="col-md-8">
          <label class="form-label">Property name</label>
          <input class="form-control" formControlName="propertyName">
          <app-field-error [control]="form.get('propertyName')" label="Property name" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Type</label>
          <select class="form-select" formControlName="propertyType">
            <option value="">Select type</option>
            @for (t of types; track t) { <option [value]="t">{{ t }}</option> }
          </select>
          <app-field-error [control]="form.get('propertyType')" label="Type" />
        </div>
        <div class="col-md-4">
          <label class="form-label">City</label>
          <input class="form-control" formControlName="city">
          <app-field-error [control]="form.get('city')" label="City" />
        </div>
        <div class="col-md-4">
          <label class="form-label">Manager name</label>
          <input class="form-control" formControlName="managerName">
          <app-field-error [control]="form.get('managerName')" label="Manager name" />
        </div>
        <div class="col-12">
          <label class="form-label">Address</label>
          <input class="form-control" formControlName="address">
          <app-field-error [control]="form.get('address')" label="Address" />
        </div>
        <div class="col-12">
          <div class="form-check">
            <input class="form-check-input" type="checkbox" id="active" formControlName="active">
            <label class="form-check-label" for="active">Active (untick to deactivate this property)</label>
          </div>
        </div>
      </div>
      <div class="mt-4">
        <button class="btn btn-primary me-2" type="submit" [disabled]="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        <a class="btn btn-outline-secondary" routerLink="/properties">Cancel</a>
      </div>
    </form>
  `
})
export class PropertyFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private svc = inject(PropertyService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  id: number | null = null;
  error = '';
  saving = false;
  types = ['Apartment', 'Villa', 'Commercial', 'House', 'Studio'];

  form = this.fb.group({
    propertyCode: ['', [Validators.required, Validators.maxLength(20)]],
    propertyName: ['', [Validators.required, Validators.maxLength(100)]],
    propertyType: ['', [Validators.required]],
    address: ['', [Validators.required, Validators.maxLength(200)]],
    city: ['', [Validators.required, Validators.maxLength(60)]],
    managerName: ['', [Validators.required, Validators.maxLength(80)]],
    active: [true]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = +id;
      this.svc.getById(this.id).subscribe({ next: p => this.form.patchValue(p), error: e => this.error = errMsg(e) });
    }
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving = true;
    this.error = '';
    const body = this.form.getRawValue() as Property;
    const req = this.id ? this.svc.update(this.id, body) : this.svc.create(body);
    req.subscribe({
      next: () => this.router.navigate(['/properties']),
      error: e => { this.error = errMsg(e); this.saving = false; }
    });
  }
}
