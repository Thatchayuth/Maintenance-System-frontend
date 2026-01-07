import { Component, OnInit, OnDestroy, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NgbModal, NgbModalRef, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { MaintenanceRequestService } from '../../../core/services/maintenance-request.service';
import { UserService, TechnicianWithWorkload } from '../../../core/services/user.service';
import { MachineService } from '../../../core/services/machine.service';
import {
  MaintenanceRequest,
  MaintenanceLog,
  Priority,
  Status,
  PaginatedResponse,
} from '../../../models';
import { User, Role } from '../../../models/user.model';
import { Machine } from '../../../models/machine.model';

@Component({
  selector: 'app-admin-requests',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgbPaginationModule],
  template: `
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="mb-1">
            <i class="fas fa-clipboard-list text-primary me-2"></i>
            Maintenance Requests
          </h2>
          <p class="text-muted mb-0">Manage and track all maintenance requests</p>
        </div>
        <button class="btn btn-outline-primary" (click)="loadRequests()">
          <i class="fas fa-sync me-1" [class.fa-spin]="loading"></i> Refresh
        </button>
      </div>

      <!-- Stats Cards -->
      <div class="row g-3 mb-4">
        <div class="col-sm-6 col-lg-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="rounded-circle bg-primary bg-opacity-10 p-3 me-3">
                  <i class="fas fa-clipboard-list text-primary fa-lg"></i>
                </div>
                <div>
                  <h3 class="mb-0">{{ totalItems }}</h3>
                  <small class="text-muted">Total Requests</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-sm-6 col-lg-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="rounded-circle bg-warning bg-opacity-10 p-3 me-3">
                  <i class="fas fa-folder-open text-warning fa-lg"></i>
                </div>
                <div>
                  <h3 class="mb-0">{{ getStatusCount('OPEN') }}</h3>
                  <small class="text-muted">Open</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-sm-6 col-lg-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="rounded-circle bg-info bg-opacity-10 p-3 me-3">
                  <i class="fas fa-spinner text-info fa-lg"></i>
                </div>
                <div>
                  <h3 class="mb-0">{{ getStatusCount('IN_PROGRESS') }}</h3>
                  <small class="text-muted">In Progress</small>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-sm-6 col-lg-3">
          <div class="card shadow-sm border-0 h-100">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="rounded-circle bg-success bg-opacity-10 p-3 me-3">
                  <i class="fas fa-check-circle text-success fa-lg"></i>
                </div>
                <div>
                  <h3 class="mb-0">{{ getStatusCount('COMPLETED') }}</h3>
                  <small class="text-muted">Completed</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters Card -->
      <div class="card shadow-sm mb-4">
        <div class="card-header bg-white py-3">
          <div class="d-flex align-items-center">
            <i class="fas fa-filter text-primary me-2"></i>
            <h5 class="mb-0">Filters</h5>
            <button class="btn btn-sm btn-link ms-auto" (click)="clearFilters()">
              Clear All
            </button>
          </div>
        </div>
        <div class="card-body">
          <div class="row g-3">
            <!-- Search -->
            <div class="col-md-4">
              <label class="form-label small text-muted">
                <i class="fas fa-search me-1"></i> Search
              </label>
              <input
                type="text"
                class="form-control"
                placeholder="Search by title..."
                [(ngModel)]="searchQuery"
                (ngModelChange)="onSearchChange($event)"
              />
            </div>
            
            <!-- Status Filter -->
            <div class="col-md-2">
              <label class="form-label small text-muted">Status</label>
              <select class="form-select" [(ngModel)]="filterStatus" (change)="applyFilters()">
                <option value="">All Status</option>
                <option *ngFor="let status of statuses" [value]="status">
                  {{ formatStatus(status) }}
                </option>
              </select>
            </div>
            
            <!-- Priority Filter -->
            <div class="col-md-2">
              <label class="form-label small text-muted">Priority</label>
              <select class="form-select" [(ngModel)]="filterPriority" (change)="applyFilters()">
                <option value="">All Priority</option>
                <option *ngFor="let priority of priorities" [value]="priority">
                  {{ priority }}
                </option>
              </select>
            </div>
            
            <!-- Machine Filter -->
            <div class="col-md-2">
              <label class="form-label small text-muted">Machine</label>
              <select class="form-select" [(ngModel)]="filterMachineId" (change)="applyFilters()">
                <option value="">All Machines</option>
                <option *ngFor="let machine of machines" [value]="machine.id">
                  {{ machine.name }}
                </option>
              </select>
            </div>
            
            <!-- Items per page -->
            <div class="col-md-2">
              <label class="form-label small text-muted">Show</label>
              <select class="form-select" [(ngModel)]="pageSize" (change)="onPageSizeChange()">
                <option [value]="10">10 items</option>
                <option [value]="25">25 items</option>
                <option [value]="50">50 items</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Requests Table -->
      <div class="card shadow-sm">
        <div class="card-body p-0">
          <!-- Loading State -->
          <div *ngIf="loading" class="text-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
            <p class="text-muted mt-2 mb-0">Loading requests...</p>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loading && requests.length === 0" class="text-center py-5">
            <i class="fas fa-inbox fa-3x text-muted mb-3"></i>
            <h5 class="text-muted">No requests found</h5>
            <p class="text-muted mb-0">Try adjusting your filters</p>
          </div>

          <!-- Table -->
          <div *ngIf="!loading && requests.length > 0" class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="bg-light">
                <tr>
                  <th class="border-0 ps-4">Request</th>
                  <th class="border-0">Machine</th>
                  <th class="border-0">Priority</th>
                  <th class="border-0">Status</th>
                  <th class="border-0">Requested By</th>
                  <th class="border-0">Assigned To</th>
                  <th class="border-0">Created</th>
                  <th class="border-0 text-end pe-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let request of requests">
                  <td class="ps-4">
                    <div class="fw-semibold">{{ request.title }}</div>
                    <small class="text-muted">{{ request.id | slice:0:8 }}...</small>
                  </td>
                  <td>
                    <span class="badge bg-secondary bg-opacity-10 text-secondary">
                      {{ request.machine?.name || 'N/A' }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="getPriorityBadgeClass(request.priority)">
                      {{ request.priority }}
                    </span>
                  </td>
                  <td>
                    <span class="badge" [ngClass]="getStatusBadgeClass(request.status)">
                      <i class="fas me-1" [ngClass]="getStatusIcon(request.status)"></i>
                      {{ formatStatus(request.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="d-flex align-items-center">
                      <div class="avatar-sm bg-primary bg-opacity-10 rounded-circle me-2 d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                        <i class="fas fa-user text-primary small"></i>
                      </div>
                      <span>{{ request.requestedByUser?.fullName || 'Unknown' }}</span>
                    </div>
                  </td>
                  <td>
                    <div *ngIf="request.assignedToUser" class="d-flex align-items-center">
                      <div class="avatar-sm bg-success bg-opacity-10 rounded-circle me-2 d-flex align-items-center justify-content-center" style="width: 32px; height: 32px;">
                        <i class="fas fa-user-cog text-success small"></i>
                      </div>
                      <span>{{ request.assignedToUser.fullName }}</span>
                    </div>
                    <span *ngIf="!request.assignedToUser" class="text-muted">
                      <i class="fas fa-user-slash me-1"></i> Not assigned
                    </span>
                  </td>
                  <td>
                    <small class="text-muted">{{ request.createdAt | date:'short' }}</small>
                  </td>
                  <td class="text-end pe-4">
                    <div class="btn-group btn-group-sm">
                      <button
                        class="btn btn-outline-primary"
                        title="View Details"
                        (click)="openViewModal(request)"
                      >
                        <i class="fas fa-eye"></i>
                      </button>
                      <button
                        class="btn btn-outline-success"
                        title="Assign Technician"
                        (click)="openAssignModal(request)"
                        [disabled]="request.status === 'COMPLETED' || request.status === 'CANCELED'"
                      >
                        <i class="fas fa-user-plus"></i>
                      </button>
                      <button
                        class="btn btn-outline-info"
                        title="Change Status"
                        (click)="openStatusModal(request)"
                        [disabled]="request.status === 'COMPLETED' || request.status === 'CANCELED'"
                      >
                        <i class="fas fa-edit"></i>
                      </button>
                      <button
                        class="btn btn-outline-danger"
                        title="Delete"
                        (click)="openDeleteModal(request)"
                      >
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Pagination -->
        <div *ngIf="!loading && requests.length > 0" class="card-footer bg-white d-flex justify-content-between align-items-center">
          <small class="text-muted">
            Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, totalItems) }} of {{ totalItems }} requests
          </small>
          <ngb-pagination
            [collectionSize]="totalItems"
            [(page)]="currentPage"
            [pageSize]="pageSize"
            [maxSize]="5"
            [rotate]="true"
            [boundaryLinks]="true"
            (pageChange)="onPageChange($event)"
          ></ngb-pagination>
        </div>
      </div>
    </div>

    <!-- View Request Modal -->
    <ng-template #viewModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title">
          <i class="fas fa-clipboard-list text-primary me-2"></i>
          Request Details
        </h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body" *ngIf="selectedRequest">
        <div class="row g-3">
          <div class="col-12">
            <h5>{{ selectedRequest.title }}</h5>
            <p class="text-muted">{{ selectedRequest.description }}</p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Machine</label>
            <p class="mb-0">{{ selectedRequest.machine?.name || 'N/A' }}</p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Priority</label>
            <p class="mb-0">
              <span class="badge" [ngClass]="getPriorityBadgeClass(selectedRequest.priority)">
                {{ selectedRequest.priority }}
              </span>
            </p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Status</label>
            <p class="mb-0">
              <span class="badge" [ngClass]="getStatusBadgeClass(selectedRequest.status)">
                {{ formatStatus(selectedRequest.status) }}
              </span>
            </p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Created</label>
            <p class="mb-0">{{ selectedRequest.createdAt | date:'medium' }}</p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Requested By</label>
            <p class="mb-0">{{ selectedRequest.requestedByUser?.fullName || 'Unknown' }}</p>
          </div>
          
          <div class="col-md-6">
            <label class="form-label small text-muted">Assigned To</label>
            <p class="mb-0">{{ selectedRequest.assignedToUser?.fullName || 'Not assigned' }}</p>
          </div>

          <!-- Image -->
          <div class="col-12" *ngIf="selectedRequest.imageUrl">
            <label class="form-label small text-muted">Attached Image</label>
            <img [src]="selectedRequest.imageUrl" class="img-fluid rounded" alt="Request image">
          </div>
          
          <!-- Logs -->
          <div class="col-12" *ngIf="requestLogs.length > 0">
            <label class="form-label small text-muted">Activity Log</label>
            <div class="timeline">
              <div *ngFor="let log of requestLogs" class="timeline-item mb-3">
                <div class="d-flex">
                  <div class="timeline-icon bg-primary bg-opacity-10 rounded-circle p-2 me-3">
                    <i class="fas fa-history text-primary small"></i>
                  </div>
                  <div>
                    <small class="text-muted">{{ log.createdAt | date:'short' }}</small>
                    <p class="mb-0">{{ log.message }}</p>
                    <small class="text-muted">by {{ log.actionByUser?.fullName || 'System' }}</small>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Close</button>
      </div>
    </ng-template>

    <!-- Assign Technician Modal -->
    <ng-template #assignModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title">
          <i class="fas fa-user-plus text-success me-2"></i>
          Assign Technician
        </h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body" *ngIf="selectedRequest">
        <p class="mb-3">
          Assign a technician to: <strong>{{ selectedRequest.title }}</strong>
        </p>
        
        <!-- Recommended Technician -->
        <div class="alert alert-success d-flex align-items-center mb-3" *ngIf="technicians.length > 0">
          <i class="fas fa-lightbulb me-2"></i>
          <div>
            <strong>Recommended:</strong> {{ technicians[0].fullName }} 
            <span class="badge bg-info ms-1">{{ technicians[0].inProgressCount + technicians[0].openCount }} tasks</span>
          </div>
        </div>

        <div class="mb-3">
          <label class="form-label">Select Technician</label>
          <select class="form-select" [(ngModel)]="selectedTechnicianId">
            <option value="">-- Select Technician --</option>
            <option *ngFor="let tech of technicians; let i = index" [value]="tech.id">
              {{ tech.fullName }} 
              - In Progress: {{ tech.inProgressCount }}, Open: {{ tech.openCount }}
              <span *ngIf="i === 0"> ⭐ Recommended</span>
            </option>
          </select>
        </div>

        <!-- Workload Table -->
        <div class="table-responsive mt-3">
          <table class="table table-sm table-bordered">
            <thead class="table-light">
              <tr>
                <th>Technician</th>
                <th class="text-center">In Progress</th>
                <th class="text-center">Open</th>
                <th class="text-center">Total</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let tech of technicians; let i = index" 
                  [class.table-success]="i === 0"
                  [class.cursor-pointer]="true"
                  (click)="selectedTechnicianId = tech.id">
                <td>
                  {{ tech.fullName }}
                  <span *ngIf="i === 0" class="badge bg-success ms-1">Recommended</span>
                </td>
                <td class="text-center">
                  <span class="badge bg-info">{{ tech.inProgressCount }}</span>
                </td>
                <td class="text-center">
                  <span class="badge bg-warning text-dark">{{ tech.openCount }}</span>
                </td>
                <td class="text-center">{{ tech.totalAssigned }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Cancel</button>
        <button
          type="button"
          class="btn btn-success"
          [disabled]="!selectedTechnicianId || assigning"
          (click)="assignTechnician()"
        >
          <span *ngIf="assigning" class="spinner-border spinner-border-sm me-1"></span>
          <i *ngIf="!assigning" class="fas fa-check me-1"></i>
          Assign
        </button>
      </div>
    </ng-template>

    <!-- Change Status Modal -->
    <ng-template #statusModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title">
          <i class="fas fa-edit text-info me-2"></i>
          Change Status
        </h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body" *ngIf="selectedRequest">
        <p class="mb-3">
          Change status for: <strong>{{ selectedRequest.title }}</strong>
        </p>
        <div class="mb-3">
          <label class="form-label">Current Status</label>
          <p>
            <span class="badge" [ngClass]="getStatusBadgeClass(selectedRequest.status)">
              {{ formatStatus(selectedRequest.status) }}
            </span>
          </p>
        </div>
        <div class="mb-3">
          <label class="form-label">New Status</label>
          <select class="form-select" [(ngModel)]="newStatus">
            <option value="">-- Select Status --</option>
            <option *ngFor="let status of statuses" [value]="status" [disabled]="status === selectedRequest.status">
              {{ formatStatus(status) }}
            </option>
          </select>
        </div>
        <div class="mb-3">
          <label class="form-label">Message (Optional)</label>
          <textarea class="form-control" rows="3" [(ngModel)]="statusMessage" placeholder="Add a note about this status change..."></textarea>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Cancel</button>
        <button
          type="button"
          class="btn btn-info"
          [disabled]="!newStatus || updatingStatus"
          (click)="updateStatus()"
        >
          <span *ngIf="updatingStatus" class="spinner-border spinner-border-sm me-1"></span>
          <i *ngIf="!updatingStatus" class="fas fa-check me-1"></i>
          Update Status
        </button>
      </div>
    </ng-template>

    <!-- Delete Confirmation Modal -->
    <ng-template #deleteModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title">
          <i class="fas fa-trash text-danger me-2"></i>
          Confirm Delete
        </h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body" *ngIf="selectedRequest">
        <div class="text-center py-3">
          <i class="fas fa-exclamation-triangle fa-3x text-warning mb-3"></i>
          <p class="mb-1">Are you sure you want to delete this request?</p>
          <p class="fw-bold text-danger">{{ selectedRequest.title }}</p>
          <small class="text-muted">This action cannot be undone.</small>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Cancel</button>
        <button
          type="button"
          class="btn btn-danger"
          [disabled]="deleting"
          (click)="deleteRequest()"
        >
          <span *ngIf="deleting" class="spinner-border spinner-border-sm me-1"></span>
          <i *ngIf="!deleting" class="fas fa-trash me-1"></i>
          Delete
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .avatar-sm {
      width: 32px;
      height: 32px;
      font-size: 0.875rem;
    }

    .timeline-item:not(:last-child) {
      border-left: 2px solid #dee2e6;
      margin-left: 15px;
      padding-left: 20px;
    }

    .table > :not(caption) > * > * {
      padding: 1rem 0.75rem;
    }

    .btn-group-sm > .btn {
      padding: 0.35rem 0.5rem;
    }

    ngb-pagination ::ng-deep .page-link {
      color: #0d6efd;
    }

    ngb-pagination ::ng-deep .page-item.active .page-link {
      background-color: #0d6efd;
      border-color: #0d6efd;
    }
  `],
})
export class AdminRequestsComponent implements OnInit, OnDestroy {
  @ViewChild('viewModal') viewModal!: TemplateRef<any>;
  @ViewChild('assignModal') assignModal!: TemplateRef<any>;
  @ViewChild('statusModal') statusModal!: TemplateRef<any>;
  @ViewChild('deleteModal') deleteModal!: TemplateRef<any>;

  Math = Math;

  // Data
  requests: MaintenanceRequest[] = [];
  allRequests: MaintenanceRequest[] = [];
  machines: Machine[] = [];
  technicians: TechnicianWithWorkload[] = [];
  requestLogs: MaintenanceLog[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  // Filters
  searchQuery = '';
  filterStatus = '';
  filterPriority = '';
  filterMachineId = '';

  // Enums
  statuses = Object.values(Status);
  priorities = Object.values(Priority);

  // State
  loading = false;
  assigning = false;
  updatingStatus = false;
  deleting = false;

  // Selected items
  selectedRequest: MaintenanceRequest | null = null;
  selectedTechnicianId = '';
  newStatus = '';
  statusMessage = '';

  // Modal reference
  private modalRef: NgbModalRef | null = null;

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(
    private requestService: MaintenanceRequestService,
    private userService: UserService,
    private machineService: MachineService,
    private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    this.loadInitialData();
    this.setupSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadInitialData(): void {
    this.loading = true;
    forkJoin({
      machines: this.machineService.getAll(),
      technicians: this.userService.getTechniciansWithWorkload(),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          this.machines = result.machines;
          this.technicians = result.technicians;
          this.loadRequests();
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  private setupSearch(): void {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.currentPage = 1;
        this.applyFilters();
      });
  }

  loadRequests(): void {
    this.loading = true;
    const filter: any = {
      page: this.currentPage,
      limit: this.pageSize,
    };

    if (this.filterStatus) filter.status = this.filterStatus;
    if (this.filterPriority) filter.priority = this.filterPriority;
    if (this.filterMachineId) filter.machineId = this.filterMachineId;

    this.requestService
      .getAll(filter)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResponse<MaintenanceRequest>) => {
          this.allRequests = response.data;
          this.totalItems = response.total;
          this.filterBySearch();
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
  }

  private filterBySearch(): void {
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      this.requests = this.allRequests.filter(
        (r) =>
          r.title.toLowerCase().includes(query) ||
          r.description.toLowerCase().includes(query)
      );
    } else {
      this.requests = [...this.allRequests];
    }
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadRequests();
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.filterStatus = '';
    this.filterPriority = '';
    this.filterMachineId = '';
    this.currentPage = 1;
    this.loadRequests();
  }

  onSearchChange(query: string): void {
    this.searchSubject.next(query);
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadRequests();
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.loadRequests();
  }

  getStatusCount(status: string): number {
    return this.allRequests.filter((r) => r.status === status).length;
  }

  // Modal methods
  openViewModal(request: MaintenanceRequest): void {
    this.selectedRequest = request;
    this.loadRequestLogs(request.id);
    this.modalRef = this.modalService.open(this.viewModal, { size: 'lg' });
  }

  openAssignModal(request: MaintenanceRequest): void {
    this.selectedRequest = request;
    this.selectedTechnicianId = request.assignedTo || '';
    this.modalRef = this.modalService.open(this.assignModal);
  }

  openStatusModal(request: MaintenanceRequest): void {
    this.selectedRequest = request;
    this.newStatus = '';
    this.statusMessage = '';
    this.modalRef = this.modalService.open(this.statusModal);
  }

  openDeleteModal(request: MaintenanceRequest): void {
    this.selectedRequest = request;
    this.modalRef = this.modalService.open(this.deleteModal);
  }

  private loadRequestLogs(requestId: string): void {
    this.requestService
      .getLogs(requestId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (logs) => {
          this.requestLogs = logs;
        },
      });
  }

  assignTechnician(): void {
    if (!this.selectedRequest || !this.selectedTechnicianId) return;

    this.assigning = true;
    this.requestService
      .assignTechnician(this.selectedRequest.id, this.selectedTechnicianId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.assigning = false;
          this.modalRef?.close();
          this.loadRequests();
        },
        error: () => {
          this.assigning = false;
        },
      });
  }

  updateStatus(): void {
    if (!this.selectedRequest || !this.newStatus) return;

    this.updatingStatus = true;
    this.requestService
      .updateStatus(this.selectedRequest.id, this.newStatus as Status, this.statusMessage)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.updatingStatus = false;
          this.modalRef?.close();
          this.loadRequests();
        },
        error: () => {
          this.updatingStatus = false;
        },
      });
  }

  deleteRequest(): void {
    if (!this.selectedRequest) return;

    this.deleting = true;
    this.requestService
      .delete(this.selectedRequest.id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.deleting = false;
          this.modalRef?.close();
          this.loadRequests();
        },
        error: () => {
          this.deleting = false;
        },
      });
  }

  // Utility methods
  formatStatus(status: string): string {
    return status.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }

  getPriorityBadgeClass(priority: string): string {
    const classes: Record<string, string> = {
      LOW: 'bg-success',
      MEDIUM: 'bg-warning text-dark',
      HIGH: 'bg-orange text-white',
      CRITICAL: 'bg-danger',
    };
    return classes[priority] || 'bg-secondary';
  }

  getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      OPEN: 'bg-warning text-dark',
      IN_PROGRESS: 'bg-info text-white',
      COMPLETED: 'bg-success',
      CANCELED: 'bg-secondary',
    };
    return classes[status] || 'bg-secondary';
  }

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      OPEN: 'fa-folder-open',
      IN_PROGRESS: 'fa-spinner',
      COMPLETED: 'fa-check-circle',
      CANCELED: 'fa-times-circle',
    };
    return icons[status] || 'fa-circle';
  }
}
