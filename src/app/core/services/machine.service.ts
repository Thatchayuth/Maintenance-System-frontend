import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Machine, CreateMachineDto, UpdateMachineDto } from '../../models';

@Injectable({
  providedIn: 'root',
})
export class MachineService {
  private readonly apiUrl = `${environment.apiUrl}/machines`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Machine[]> {
    return this.http.get<Machine[]>(this.apiUrl);
  }

  getById(id: string): Observable<Machine> {
    return this.http.get<Machine>(`${this.apiUrl}/${id}`);
  }

  create(data: CreateMachineDto): Observable<Machine> {
    return this.http.post<Machine>(this.apiUrl, data);
  }

  update(id: string, data: UpdateMachineDto): Observable<Machine> {
    return this.http.patch<Machine>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
