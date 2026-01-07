import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User, CreateUserDto, UpdateUserDto } from '../../models';

export interface UpdateProfileDto {
  fullName?: string;
  email?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface TechnicianWithWorkload extends User {
  inProgressCount: number;
  openCount: number;
  totalAssigned: number;
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly apiUrl = `${environment.apiUrl}/users`;

  constructor(private http: HttpClient) {}

  // Profile methods
  getMyProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile/me`);
  }

  updateMyProfile(data: UpdateProfileDto): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/profile/me`, data);
  }

  changeMyPassword(data: ChangePasswordDto): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.apiUrl}/profile/change-password`, data);
  }

  // Admin methods
  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  getById(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  getTechnicians(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/technicians`);
  }

  getTechniciansWithWorkload(): Observable<TechnicianWithWorkload[]> {
    return this.http.get<TechnicianWithWorkload[]>(`${this.apiUrl}/technicians/workload`);
  }

  create(data: CreateUserDto): Observable<User> {
    return this.http.post<User>(this.apiUrl, data);
  }

  update(id: string, data: UpdateUserDto): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
