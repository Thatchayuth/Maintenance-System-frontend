import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  MaintenanceRequest,
  MaintenanceLog,
  CreateMaintenanceRequestDto,
  UpdateMaintenanceRequestDto,
  FilterMaintenanceRequestDto,
  PaginatedResponse,
  RequestStats,
  Status,
} from '../../models';

@Injectable({
  providedIn: 'root',
})
export class MaintenanceRequestService {
  private readonly apiUrl = `${environment.apiUrl}/maintenance-requests`;

  constructor(private http: HttpClient) {}

  getAll(filter?: FilterMaintenanceRequestDto): Observable<PaginatedResponse<MaintenanceRequest>> {
    let params = new HttpParams();

    if (filter) {
      if (filter.machineId) params = params.set('machineId', filter.machineId);
      if (filter.priority) params = params.set('priority', filter.priority);
      if (filter.status) params = params.set('status', filter.status);
      if (filter.startDate) params = params.set('startDate', filter.startDate);
      if (filter.endDate) params = params.set('endDate', filter.endDate);
      if (filter.page) params = params.set('page', filter.page.toString());
      if (filter.limit) params = params.set('limit', filter.limit.toString());
    }

    return this.http.get<PaginatedResponse<MaintenanceRequest>>(this.apiUrl, { params });
  }

  getById(id: string): Observable<MaintenanceRequest> {
    return this.http.get<MaintenanceRequest>(`${this.apiUrl}/${id}`);
  }

  getMyRequests(): Observable<MaintenanceRequest[]> {
    return this.http.get<MaintenanceRequest[]>(`${this.apiUrl}/my-requests`);
  }

  getMyAssignments(): Observable<MaintenanceRequest[]> {
    return this.http.get<MaintenanceRequest[]>(`${this.apiUrl}/my-assignments`);
  }

  getStats(): Observable<RequestStats> {
    return this.http.get<RequestStats>(`${this.apiUrl}/stats`);
  }

  create(data: CreateMaintenanceRequestDto): Observable<MaintenanceRequest> {
    return this.http.post<MaintenanceRequest>(this.apiUrl, data);
  }

  update(id: string, data: UpdateMaintenanceRequestDto): Observable<MaintenanceRequest> {
    return this.http.patch<MaintenanceRequest>(`${this.apiUrl}/${id}`, data);
  }

  assignTechnician(id: string, technicianId: string): Observable<MaintenanceRequest> {
    return this.http.patch<MaintenanceRequest>(`${this.apiUrl}/${id}/assign`, { technicianId });
  }

  updateStatus(id: string, status: Status, message?: string): Observable<MaintenanceRequest> {
    return this.http.patch<MaintenanceRequest>(`${this.apiUrl}/${id}/status`, { status, message });
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getLogs(requestId: string): Observable<MaintenanceLog[]> {
    return this.http.get<MaintenanceLog[]>(`${environment.apiUrl}/maintenance-logs/request/${requestId}`);
  }
}
