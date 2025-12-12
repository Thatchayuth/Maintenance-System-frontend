import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { NgbPaginationModule, NgbModal, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { environment } from '../../../../environments/environment';
import { MaintenanceLog, MaintenanceRequest } from '../../../models';

interface LogWithRequest extends MaintenanceLog {
  request?: MaintenanceRequest;
}

@Component({
  selector: 'app-admin-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbTooltipModule],
  template: `
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 mb-1">
            <i class="fas fa-history me-2 text-primary"></i>
            Activity Logs
          </h1>
          <p class="text-muted mb-0">View system activity and maintenance history</p>
        </div>
        <button class="btn btn-outline-primary" (click)="loadLogs()">
          <i class="fas fa-sync me-2"></i>
          Refresh
        </button>
      </div>

      <!-- Filters Card -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <div class="d-flex align-items-center">
            <i class="fas fa-filter text-secondary me-2"></i>
            <h6 class="mb-0 fw-semibold">Filters</h6>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <!-- Search -->
            <div class="col-md-4">
              <label class="form-label small text-muted">Search</label>
              <div class="input-group">
                <span class="input-group-text bg-light border-end-0">
                  <i class="fas fa-search text-muted"></i>
                </span>
                <input
                  type="text"
                  class="form-control border-start-0"
                  placeholder="Search by message or user..."
                  [(ngModel)]="searchTerm"
                  (ngModelChange)="applyFilters()"
                >
              </div>
            </div>

            <!-- Date From -->
            <div class="col-md-3">
              <label class="form-label small text-muted">From Date</label>
              <input
                type="date"
                class="form-control"
                [(ngModel)]="dateFrom"
                (ngModelChange)="applyFilters()"
              >
            </div>

            <!-- Date To -->
            <div class="col-md-3">
              <label class="form-label small text-muted">To Date</label>
              <input
                type="date"
                class="form-control"
                [(ngModel)]="dateTo"
                (ngModelChange)="applyFilters()"
              >
            </div>

            <!-- Clear Filters -->
            <div class="col-md-2 d-flex align-items-end">
              <button class="btn btn-outline-secondary w-100" (click)="clearFilters()">
                <i class="fas fa-times me-2"></i>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
        <div class="card shadow-sm">
          <div class="card-body d-flex justify-content-center align-items-center" style="min-height: 400px;">
            <div class="text-center">
              <div class="spinner-border text-primary mb-3" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="text-muted mb-0">Loading activity logs...</p>
            </div>
          </div>
        </div>
      } @else if (error()) {
        <div class="alert alert-danger d-flex align-items-center">
          <i class="fas fa-exclamation-circle me-2"></i>
          {{ error() }}
        </div>
      } @else {
        <!-- Logs Table Card -->
        <div class="card shadow-sm">
          <div class="card-header bg-white py-3">
            <div class="d-flex justify-content-between align-items-center">
              <h6 class="mb-0 fw-semibold">
                <i class="fas fa-list me-2 text-secondary"></i>
                Log Entries
              </h6>
              <span class="badge bg-secondary">{{ filteredLogs().length }} entries</span>
            </div>
          </div>

          @if (paginatedLogs().length === 0) {
            <div class="card-body text-center py-5">
              <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
              <h5 class="text-muted">No logs found</h5>
              <p class="text-muted mb-0">
                @if (searchTerm || dateFrom || dateTo) {
                  Try adjusting your filters
                } @else {
                  Activity logs will appear here
                }
              </p>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="bg-light">
                  <tr>
                    <th class="border-0 ps-3" style="width: 180px;">
                      <i class="fas fa-clock me-2 text-muted"></i>Timestamp
                    </th>
                    <th class="border-0">
                      <i class="fas fa-user me-2 text-muted"></i>User
                    </th>
                    <th class="border-0">
                      <i class="fas fa-cog me-2 text-muted"></i>Request
                    </th>
                    <th class="border-0">
                      <i class="fas fa-comment me-2 text-muted"></i>Message
                    </th>
                    <th class="border-0 text-center" style="width: 100px;">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (log of paginatedLogs(); track log.id) {
                    <tr>
                      <td class="ps-3">
                        <div class="d-flex align-items-center">
                          <div class="bg-light rounded-circle p-2 me-2">
                            <i class="fas fa-clock text-primary small"></i>
                          </div>
                          <div>
                            <div class="small fw-medium">{{ log.createdAt | date:'MMM d, yyyy' }}</div>
                            <div class="text-muted small">{{ log.createdAt | date:'h:mm a' }}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div class="d-flex align-items-center">
                          <div class="avatar-circle me-2" [ngbTooltip]="log.actionByUser?.email || ''">
                            {{ getInitials(log.actionByUser?.fullName || 'Unknown') }}
                          </div>
                          <div>
                            <div class="fw-medium">{{ log.actionByUser?.fullName || 'Unknown User' }}</div>
                            <div class="text-muted small">{{ log.actionByUser?.role || '' }}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        @if (log.request) {
                          <div>
                            <div class="fw-medium text-truncate" style="max-width: 200px;" [ngbTooltip]="log.request.title">
                              {{ log.request.title }}
                            </div>
                            <div class="text-muted small">
                              <i class="fas fa-cog me-1"></i>
                              {{ log.request.machine?.name || 'N/A' }}
                            </div>
                          </div>
                        } @else {
                          <span class="text-muted">-</span>
                        }
                      </td>
                      <td>
                        <div class="text-truncate" style="max-width: 300px;" [ngbTooltip]="log.message">
                          <span [class]="getMessageBadgeClass(log.message)">
                            <i [class]="getMessageIcon(log.message) + ' me-1'"></i>
                          </span>
                          {{ log.message }}
                        </div>
                      </td>
                      <td class="text-center">
                        <button
                          class="btn btn-sm btn-outline-primary"
                          (click)="viewLogDetails(log)"
                          ngbTooltip="View Details"
                        >
                          <i class="fas fa-eye"></i>
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>

            <!-- Pagination -->
            @if (filteredLogs().length > pageSize) {
              <div class="card-footer bg-white border-top d-flex justify-content-between align-items-center">
                <div class="text-muted small">
                  Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, filteredLogs().length) }}
                  of {{ filteredLogs().length }} entries
                </div>
                <ngb-pagination
                  [collectionSize]="filteredLogs().length"
                  [(page)]="currentPage"
                  [pageSize]="pageSize"
                  [maxSize]="5"
                  [ellipses]="true"
                  [boundaryLinks]="true"
                  size="sm"
                ></ngb-pagination>
              </div>
            }
          }
        </div>
      }

      <!-- Log Detail Modal -->
      @if (selectedLog()) {
        <div class="modal fade show d-block" tabindex="-1" style="background: rgba(0,0,0,0.5);">
          <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
              <div class="modal-header">
                <h5 class="modal-title">
                  <i class="fas fa-history me-2 text-primary"></i>
                  Log Details
                </h5>
                <button type="button" class="btn-close" (click)="closeModal()"></button>
              </div>
              <div class="modal-body">
                <div class="row g-3">
                  <!-- Timestamp -->
                  <div class="col-md-6">
                    <div class="bg-light rounded p-3">
                      <label class="text-muted small d-block mb-1">
                        <i class="fas fa-clock me-1"></i>Timestamp
                      </label>
                      <span class="fw-medium">{{ selectedLog()!.createdAt | date:'medium' }}</span>
                    </div>
                  </div>

                  <!-- User -->
                  <div class="col-md-6">
                    <div class="bg-light rounded p-3">
                      <label class="text-muted small d-block mb-1">
                        <i class="fas fa-user me-1"></i>Action By
                      </label>
                      <span class="fw-medium">{{ selectedLog()!.actionByUser?.fullName || 'Unknown' }}</span>
                      @if (selectedLog()!.actionByUser?.email) {
                        <div class="text-muted small">{{ selectedLog()!.actionByUser?.email }}</div>
                      }
                    </div>
                  </div>

                  <!-- Request Info -->
                  @if (selectedLog()!.request) {
                    <div class="col-12">
                      <div class="bg-light rounded p-3">
                        <label class="text-muted small d-block mb-1">
                          <i class="fas fa-clipboard-list me-1"></i>Related Request
                        </label>
                        <div class="fw-medium">{{ selectedLog()!.request!.title }}</div>
                        <div class="text-muted small mt-1">
                          <span class="me-3">
                            <i class="fas fa-cog me-1"></i>
                            {{ selectedLog()!.request!.machine?.name || 'N/A' }}
                          </span>
                          <span class="badge" [class]="getStatusBadgeClass(selectedLog()!.request!.status)">
                            {{ selectedLog()!.request!.status }}
                          </span>
                        </div>
                      </div>
                    </div>
                  }

                  <!-- Message -->
                  <div class="col-12">
                    <div class="bg-light rounded p-3">
                      <label class="text-muted small d-block mb-1">
                        <i class="fas fa-comment me-1"></i>Message
                      </label>
                      <p class="mb-0 fw-medium">{{ selectedLog()!.message }}</p>
                    </div>
                  </div>

                  <!-- Log ID -->
                  <div class="col-12">
                    <div class="text-muted small">
                      <i class="fas fa-fingerprint me-1"></i>
                      Log ID: <code>{{ selectedLog()!.id }}</code>
                    </div>
                  </div>
                </div>
              </div>
              <div class="modal-footer">
                <button type="button" class="btn btn-secondary" (click)="closeModal()">
                  <i class="fas fa-times me-2"></i>Close
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .avatar-circle {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .table th {
      font-weight: 600;
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: #6c757d;
    }

    .table td {
      vertical-align: middle;
      padding: 1rem 0.75rem;
    }

    .badge {
      font-weight: 500;
    }

    .modal.show {
      display: block;
    }

    code {
      background: #e9ecef;
      padding: 0.2rem 0.4rem;
      border-radius: 0.25rem;
      font-size: 0.8rem;
    }
  `]
})
export class AdminLogsComponent implements OnInit {
  Math = Math;

  logs = signal<LogWithRequest[]>([]);
  filteredLogs = signal<LogWithRequest[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);
  selectedLog = signal<LogWithRequest | null>(null);

  searchTerm = '';
  dateFrom = '';
  dateTo = '';
  currentPage = 1;
  pageSize = 15;

  paginatedLogs = computed(() => {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredLogs().slice(start, end);
  });

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.http.get<LogWithRequest[]>(`${environment.apiUrl}/maintenance-logs`)
      .subscribe({
        next: (logs) => {
          this.logs.set(logs);
          this.applyFilters();
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Error loading logs:', err);
          this.error.set('Failed to load activity logs. Please try again.');
          this.isLoading.set(false);
        }
      });
  }

  applyFilters(): void {
    let filtered = [...this.logs()];

    // Search filter
    if (this.searchTerm) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(log =>
        log.message?.toLowerCase().includes(search) ||
        log.actionByUser?.fullName?.toLowerCase().includes(search) ||
        log.request?.title?.toLowerCase().includes(search)
      );
    }

    // Date from filter
    if (this.dateFrom) {
      const fromDate = new Date(this.dateFrom);
      fromDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(log => new Date(log.createdAt) >= fromDate);
    }

    // Date to filter
    if (this.dateTo) {
      const toDate = new Date(this.dateTo);
      toDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(log => new Date(log.createdAt) <= toDate);
    }

    this.filteredLogs.set(filtered);
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.dateFrom = '';
    this.dateTo = '';
    this.applyFilters();
  }

  viewLogDetails(log: LogWithRequest): void {
    this.selectedLog.set(log);
  }

  closeModal(): void {
    this.selectedLog.set(null);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  }

  getMessageIcon(message: string): string {
    const msg = message.toLowerCase();
    if (msg.includes('created') || msg.includes('submitted')) return 'fas fa-plus-circle text-success';
    if (msg.includes('assigned')) return 'fas fa-user-plus text-info';
    if (msg.includes('completed') || msg.includes('resolved')) return 'fas fa-check-circle text-success';
    if (msg.includes('canceled') || msg.includes('cancelled')) return 'fas fa-times-circle text-danger';
    if (msg.includes('progress') || msg.includes('started')) return 'fas fa-spinner text-warning';
    if (msg.includes('updated') || msg.includes('changed')) return 'fas fa-edit text-primary';
    return 'fas fa-info-circle text-secondary';
  }

  getMessageBadgeClass(message: string): string {
    return '';
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'OPEN': return 'bg-warning text-dark';
      case 'IN_PROGRESS': return 'bg-info';
      case 'COMPLETED': return 'bg-success';
      case 'CANCELED': return 'bg-secondary';
      default: return 'bg-secondary';
    }
  }
}
