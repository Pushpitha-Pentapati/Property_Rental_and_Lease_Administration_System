import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardSummary, Lease, MaintenanceRequest, Property, RentalUnit, Tenant } from './models';

export const API_URL = 'http://localhost:8080/api';

/** Turns an HTTP error from the backend into a readable message. */
export function errMsg(e: any): string {
  if (e?.status === 0) return 'Cannot reach the backend. Is Spring Boot running on port 8080?';
  const body = e?.error;
  let msg: string = body?.message || 'Request failed';
  if (body?.fieldErrors) {
    msg += ': ' + Object.entries(body.fieldErrors).map(([k, v]) => `${k} ${v}`).join(', ');
  }
  return msg;
}

/** Typed GET / POST / PUT / DELETE calls shared by every resource. */
export class CrudService<T> {
  constructor(protected http: HttpClient, private resource: string) {}

  private get url(): string { return `${API_URL}/${this.resource}`; }

  getAll(): Observable<T[]> { return this.http.get<T[]>(this.url); }
  getById(id: number): Observable<T> { return this.http.get<T>(`${this.url}/${id}`); }
  create(item: T): Observable<T> { return this.http.post<T>(this.url, item); }
  update(id: number, item: T): Observable<T> { return this.http.put<T>(`${this.url}/${id}`, item); }
  delete(id: number): Observable<any> { return this.http.delete<any>(`${this.url}/${id}`); }
}

@Injectable({ providedIn: 'root' })
export class PropertyService extends CrudService<Property> {
  constructor(http: HttpClient) { super(http, 'properties'); }
}

@Injectable({ providedIn: 'root' })
export class UnitService extends CrudService<RentalUnit> {
  constructor(http: HttpClient) { super(http, 'units'); }
}

@Injectable({ providedIn: 'root' })
export class TenantService extends CrudService<Tenant> {
  constructor(http: HttpClient) { super(http, 'tenants'); }
}

@Injectable({ providedIn: 'root' })
export class LeaseService extends CrudService<Lease> {
  constructor(http: HttpClient) { super(http, 'leases'); }
}

@Injectable({ providedIn: 'root' })
export class MaintenanceService extends CrudService<MaintenanceRequest> {
  constructor(http: HttpClient) { super(http, 'maintenance-requests'); }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  constructor(private http: HttpClient) {}
  getSummary(): Observable<DashboardSummary> { return this.http.get<DashboardSummary>(`${API_URL}/dashboard`); }
}
