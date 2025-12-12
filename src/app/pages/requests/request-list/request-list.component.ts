import { Component, OnInit, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MaintenanceRequestService, MachineService } from '../../../core/services';
import { MaintenanceRequest, Machine, Priority, Status, FilterMaintenanceRequestDto } from '../../../models';

@Component({
  selector: 'app-request-list',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    DatePipe,
  ],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h3 mb-0">Maintenance Requests</h1>
        <a routerLink="/requests/create" class="btn btn-primary">
          <i class="fas fa-plus me-2"></i>
          New Request
        </a>
      </div>

      <!-- Filters -->
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-md-3">
              <label class="form-label">Machine</label>
              <select class="form-select" [(ngModel)]="filter.machineId" (change)="loadRequests()">
                <option [ngValue]="undefined">All Machines</option>
                @for (machine of machines(); track machine.id) {
                  <option [ngValue]="machine.id">{{ machine.name }}</option>
                }
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label">Priority</label>
              <select class="form-select" [(ngModel)]="filter.priority" (change)="loadRequests()">
                <option [ngValue]="undefined">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>

            <div class="col-md-3">
              <label class="form-label">Status</label>
              <select class="form-select" [(ngModel)]="filter.status" (change)="loadRequests()">
                <option [ngValue]="undefined">All Statuses</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="CANCELED">Canceled</option>
              </select>
            </div>

            <div class="col-md-3 d-flex align-items-end">
              <button class="btn btn-outline-secondary" (click)="clearFilters()">
                <i class="fas fa-times me-2"></i>
                Clear Filters
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Data Table -->
      <div class="card shadow-sm">
        @if (isLoading()) {
          <div class="card-body d-flex justify-content-center align-items-center" style="min-height: 300px;">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover mb-0">
              <thead class="table-light">
                <tr>
                  <th>Title</th>
                  <th>Machine</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Requested By</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (row of requests(); track row.id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/requests', row.id]" class="text-decoration-none fw-medium">
                        {{ row.title }}
                      </a>
                    </td>
                    <td>{{ row.machine?.name || 'N/A' }}</td>
                    <td>
                      <span class="badge" [ngClass]="getPriorityBadgeClass(row.priority)">
                        {{ row.priority }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="getStatusBadgeClass(row.status)">
                        {{ formatStatus(row.status) }}
                      </span>
                    </td>
                    <td>{{ row.requestedByUser?.fullName || 'N/A' }}</td>
                    <td>{{ row.createdAt | date:'short' }}</td>
                    <td>
                      <a [routerLink]="['/requests', row.id]" class="btn btn-sm btn-outline-primary" title="View Details">
                        <i class="fas fa-eye"></i>
                      </a>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="text-center py-5">
                      <i class="fas fa-inbox fa-3x text-muted mb-3 d-block"></i>
                      <p class="text-muted mb-0">No requests found</p>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          @if (totalItems() > 0) {
            <div class="card-footer d-flex justify-content-between align-items-center">
              <div class="text-muted">
                Showing {{ (filter.page! - 1) * filter.limit! + 1 }} to {{ Math.min(filter.page! * filter.limit!, totalItems()) }} of {{ totalItems() }} entries
              </div>
              <nav>
                <ul class="pagination mb-0">
                  <li class="page-item" [class.disabled]="filter.page === 1">
                    <button class="page-link" (click)="goToPage(1)" [disabled]="filter.page === 1">
                      <i class="fas fa-angle-double-left"></i>
                    </button>
                  </li>
                  <li class="page-item" [class.disabled]="filter.page === 1">
                    <button class="page-link" (click)="goToPage(filter.page! - 1)" [disabled]="filter.page === 1">
                      <i class="fas fa-angle-left"></i>
                    </button>
                  </li>
                  @for (page of getPageNumbers(); track page) {
                    <li class="page-item" [class.active]="page === filter.page">
                      <button class="page-link" (click)="goToPage(page)">{{ page }}</button>
                    </li>
                  }
                  <li class="page-item" [class.disabled]="filter.page === getTotalPages()">
                    <button class="page-link" (click)="goToPage(filter.page! + 1)" [disabled]="filter.page === getTotalPages()">
                      <i class="fas fa-angle-right"></i>
                    </button>
                  </li>
                  <li class="page-item" [class.disabled]="filter.page === getTotalPages()">
                    <button class="page-link" (click)="goToPage(getTotalPages())" [disabled]="filter.page === getTotalPages()">
                      <i class="fas fa-angle-double-right"></i>
                    </button>
                  </li>
                </ul>
              </nav>
              <div>
                <select class="form-select form-select-sm" [(ngModel)]="filter.limit" (change)="onPageSizeChange()">
                  <option [ngValue]="5">5 per page</option>
                  <option [ngValue]="10">10 per page</option>
                  <option [ngValue]="25">25 per page</option>
                  <option [ngValue]="50">50 per page</option>
                </select>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class RequestListComponent implements OnInit {
  requests = signal<MaintenanceRequest[]>([]);
  machines = signal<Machine[]>([]);
  isLoading = signal(true);
  totalItems = signal(0);

  filter: FilterMaintenanceRequestDto = {
    page: 1,
    limit: 10,
  };

  Math = Math;

  constructor(
    private requestService: MaintenanceRequestService,
    private machineService: MachineService
  ) {}

  ngOnInit(): void {
    this.loadMachines();
    this.loadRequests();
  }

  loadMachines(): void {
    this.machineService.getAll().subscribe({
      next: (data) => this.machines.set(data),
    });
  }

  loadRequests(): void {
    this.isLoading.set(true);
    this.requestService.getAll(this.filter).subscribe({
      next: (response) => {
        this.requests.set(response.data);
        this.totalItems.set(response.total);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.getTotalPages()) return;
    this.filter.page = page;
    this.loadRequests();
  }

  onPageSizeChange(): void {
    this.filter.page = 1;
    this.loadRequests();
  }

  getTotalPages(): number {
    return Math.ceil(this.totalItems() / this.filter.limit!);
  }

  getPageNumbers(): number[] {
    const totalPages = this.getTotalPages();
    const currentPage = this.filter.page!;
    const pages: number[] = [];
    
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, currentPage + 2);
    
    if (end - start < 4) {
      if (start === 1) {
        end = Math.min(totalPages, 5);
      } else {
        start = Math.max(1, totalPages - 4);
      }
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
  }

  clearFilters(): void {
    this.filter = { page: 1, limit: 10 };
    this.loadRequests();
  }

  getPriorityBadgeClass(priority: Priority): string {
    const classes: Record<Priority, string> = {
      [Priority.LOW]: 'bg-success',
      [Priority.MEDIUM]: 'bg-info',
      [Priority.HIGH]: 'bg-warning text-dark',
      [Priority.CRITICAL]: 'bg-danger',
    };
    return classes[priority] || 'bg-secondary';
  }

  getStatusBadgeClass(status: Status): string {
    const classes: Record<Status, string> = {
      [Status.OPEN]: 'bg-primary',
      [Status.IN_PROGRESS]: 'bg-warning text-dark',
      [Status.COMPLETED]: 'bg-success',
      [Status.CANCELED]: 'bg-secondary',
    };
    return classes[status] || 'bg-secondary';
  }

  formatStatus(status: Status): string {
    return status.replace('_', ' ');
  }
}
