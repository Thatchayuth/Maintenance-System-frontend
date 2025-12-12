import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Setting {
  id: string;
  key: string;
  value: string;
  type: string;
  description: string;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SettingsObject {
  [key: string]: any;
}

export interface BulkUpdateSettingsDto {
  settings: { key: string; value: string }[];
}

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api/settings';

  getAll(): Observable<Setting[]> {
    return this.http.get<Setting[]>(this.apiUrl);
  }

  getByCategory(category: string): Observable<Setting[]> {
    return this.http.get<Setting[]>(`${this.apiUrl}?category=${category}`);
  }

  getAllAsObject(): Observable<SettingsObject> {
    return this.http.get<SettingsObject>(`${this.apiUrl}/object`);
  }

  getCategoryAsObject(category: string): Observable<SettingsObject> {
    return this.http.get<SettingsObject>(`${this.apiUrl}/object?category=${category}`);
  }

  getByKey(key: string): Observable<Setting> {
    return this.http.get<Setting>(`${this.apiUrl}/${key}`);
  }

  update(key: string, value: string): Observable<Setting> {
    return this.http.put<Setting>(`${this.apiUrl}/${key}`, { value });
  }

  bulkUpdate(settings: { key: string; value: string }[]): Observable<Setting[]> {
    return this.http.put<Setting[]>(`${this.apiUrl}/bulk`, { settings });
  }

  delete(key: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${key}`);
  }
}
