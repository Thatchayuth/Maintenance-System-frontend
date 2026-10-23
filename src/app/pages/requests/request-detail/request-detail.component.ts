import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MaintenanceRequestService, UserService, AuthService, WebsocketService, NotificationService } from '../../../core/services';
import { TechnicianWithWorkload } from '../../../core/services/user.service';
import { MaintenanceRequest, User, Status, Priority, Role } from '../../../models';

@Component({
  selector: 'app-request-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    DatePipe,
  ],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex align-items-center mb-4">
        <a routerLink="/requests" class="btn btn-outline-secondary me-3">
          <i class="fas fa-arrow-left"></i>
        </a>
        <h1 class="h3 mb-0">Request Details</h1>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center align-items-center" style="min-height: 300px;">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else if (request()) {
        <div class="row g-4">
          <!-- Main Info -->
          <div class="col-lg-8">
            <!-- Request Info Card -->
            <div class="card shadow-sm mb-4">
              <div class="card-header bg-white">
                <h5 class="card-title mb-1">{{ request()?.title }}</h5>
                <small class="text-muted">Created {{ request()?.createdAt | date:'medium' }}</small>
              </div>
              <div class="card-body">
                <div class="d-flex gap-2 mb-4">
                  <span class="badge" [ngClass]="getPriorityBadgeClass(request()?.priority)">
                    {{ request()?.priority }}
                  </span>
                  <span class="badge" [ngClass]="getStatusBadgeClass(request()?.status)">
                    {{ formatStatus(request()?.status) }}
                  </span>
                </div>

                <hr>

                <h6 class="text-secondary mb-2">
                  <i class="fas fa-align-left me-2"></i>Description
                </h6>
                <p class="text-muted" style="white-space: pre-wrap;">{{ request()?.description }}</p>

                @if (request()?.imageUrl) {
                  <hr>
                  <h6 class="text-secondary mb-2">
                    <i class="fas fa-camera me-2"></i>Attached Image
                  </h6>
                  <img [src]="request()?.imageUrl" alt="Request Image" class="img-fluid rounded shadow-sm cursor-pointer" 
                       style="max-width: 400px; cursor: pointer;" (click)="openImageModal()">
                }
              </div>
            </div>

            <!-- Machine Info Card -->
            <div class="card shadow-sm mb-4">
              <div class="card-header bg-white d-flex align-items-center">
                <i class="fas fa-cogs text-primary me-2"></i>
                <h5 class="card-title mb-0">Machine Information</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label text-muted small mb-0">Code</label>
                    <p class="fw-medium mb-0">{{ request()?.machine?.code }}</p>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small mb-0">Name</label>
                    <p class="fw-medium mb-0">{{ request()?.machine?.name }}</p>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small mb-0">Location</label>
                    <p class="fw-medium mb-0">{{ request()?.machine?.location || 'N/A' }}</p>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label text-muted small mb-0">Description</label>
                    <p class="fw-medium mb-0">{{ request()?.machine?.description || 'N/A' }}</p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Activity Timeline -->
            <div class="card shadow-sm">
              <div class="card-header bg-white d-flex align-items-center">
                <i class="fas fa-clock text-primary me-2"></i>
                <h5 class="card-title mb-0">Activity Timeline</h5>
              </div>
              <div class="card-body">
                @if (request()?.logs && request()!.logs!.length > 0) {
                  <div class="timeline">
                    @for (log of request()?.logs; track log.id) {
                      <div class="d-flex align-items-start gap-3 pb-3 mb-3 border-bottom">
                        <div class="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center" 
                             style="width: 40px; height: 40px; min-width: 40px;">
                          <i class="fas fa-clock text-primary"></i>
                        </div>
                        <div class="flex-grow-1">
                          <p class="fw-medium text-dark mb-1">{{ log.message }}</p>
                          <div class="d-flex align-items-center gap-2 small text-muted">
                            <span><i class="fas fa-user me-1"></i>{{ log.actionByUser?.fullName }}</span>
                            <span>•</span>
                            <span>{{ log.createdAt | date:'medium' }}</span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="text-muted text-center py-3 mb-0">
                    <i class="fas fa-info-circle me-2"></i>No activity yet
                  </p>
                }
              </div>
            </div>
          </div>

          <!-- Sidebar -->
          <div class="col-lg-4">
            <!-- People Card -->
            <div class="card shadow-sm mb-4">
              <div class="card-header bg-white d-flex align-items-center">
                <i class="fas fa-users text-primary me-2"></i>
                <h5 class="card-title mb-0">People</h5>
              </div>
              <div class="card-body">
                <div class="mb-3">
                  <label class="form-label text-muted small mb-0">
                    <i class="fas fa-user me-1"></i>Requested By
                  </label>
                  <p class="fw-medium mb-0">{{ request()?.requestedByUser?.fullName }}</p>
                </div>
                <div>
                  <label class="form-label text-muted small mb-0">
                    <i class="fas fa-wrench me-1"></i>Assigned To
                  </label>
                  @if (request()?.assignedToUser) {
                    <p class="fw-medium mb-0">{{ request()?.assignedToUser?.fullName }}</p>
                  } @else {
                    <p class="text-muted fst-italic mb-0">Not assigned</p>
                  }
                </div>
              </div>
            </div>

            <!-- Admin Actions -->
            @if (authService.isAdmin()) {
              <div class="card shadow-sm mb-4">
                <div class="card-header bg-white d-flex align-items-center">
                  <i class="fas fa-user-shield text-primary me-2"></i>
                  <h5 class="card-title mb-0">Admin Actions</h5>
                </div>
                <div class="card-body">
                  <!-- Recommended Technician -->
                  @if (technicians().length > 0) {
                    <div class="alert alert-success d-flex align-items-center mb-3 py-2">
                      <i class="fas fa-lightbulb me-2"></i>
                      <small>
                        <strong>Recommended:</strong> {{ technicians()[0].fullName }} 
                        <span class="badge bg-info ms-1">{{ technicians()[0].inProgressCount + technicians()[0].openCount }} tasks</span>
                      </small>
                    </div>
                  }
                  
                  <!-- Assign Technician -->
                  <div class="mb-3">
                    <label class="form-label">Assign Technician</label>
                    <select class="form-select" [(ngModel)]="selectedTechnicianId" 
                            (ngModelChange)="onTechnicianChange($event)"
                            [disabled]="request()?.status === 'COMPLETED' || request()?.status === 'CANCELED'">
                      <option [ngValue]="null">Select technician...</option>
                      @for (tech of technicians(); track tech.id; let i = $index) {
                        <option [ngValue]="tech.id">
                          {{ tech.fullName }} - In Progress: {{ tech.inProgressCount }}, Open: {{ tech.openCount }}
                          {{ i === 0 ? ' ⭐' : '' }}
                        </option>
                      }
                    </select>
                    @if (request()?.status === 'COMPLETED' || request()?.status === 'CANCELED') {
                      <small class="text-muted mt-1 d-block">
                        <i class="fas fa-lock me-1"></i>Cannot change technician for {{ formatStatus(request()?.status) }} requests
                      </small>
                    }
                  </div>

                  <!-- Workload Info -->
                  <div class="small text-muted">
                    <i class="fas fa-info-circle me-1"></i>
                    Technicians sorted by workload (least first)
                  </div>
                </div>
              </div>
            }

            <!-- Status Update (Admin/Technician) -->
            @if (authService.isAdmin() || (authService.isTechnician() && request()?.assignedTo === authService.currentUser()?.id)) {
              <div class="card shadow-sm">
                <div class="card-header bg-white d-flex align-items-center">
                  <i class="fas fa-sync text-primary me-2"></i>
                  <h5 class="card-title mb-0">Update Status</h5>
                </div>
                <div class="card-body">
                  <div class="mb-3">
                    <label class="form-label">New Status</label>
                    <select class="form-select" [(ngModel)]="selectedStatus" (change)="updateStatus()">
                      <option value="OPEN">Open</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="COMPLETED">Completed</option>
                      <option value="CANCELED">Canceled</option>
                    </select>
                  </div>

                  @if (selectedStatus === 'COMPLETED') {
                    <div class="mb-0">
                      <label class="form-label">
                        <i class="fas fa-calendar-check me-1"></i>
                        Completion Date
                      </label>
                      <input 
                        type="date" 
                        class="form-control" 
                        [(ngModel)]="completionDate"
                        [max]="getTodayDate()"
                        [min]="getRequestCreatedDate()"
                        (change)="updateStatus()"
                      />
                      <small class="text-muted d-block mt-1">
                        <i class="fas fa-info-circle me-1"></i>
                        Select actual completion date for accurate downtime calculation
                      </small>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class RequestDetailComponent implements OnInit, OnDestroy {
  request = signal<MaintenanceRequest | null>(null);
  technicians = signal<TechnicianWithWorkload[]>([]);
  isLoading = signal(true);
  
  selectedTechnicianId: string | null = null;
  selectedStatus: Status | null = null;
  completionDate: string = '';
  
  private subscriptions: Subscription[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private requestService: MaintenanceRequestService,
    private userService: UserService,
    public authService: AuthService,
    private wsService: WebsocketService,
    private NotificationService: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    this.loadRequest(id);
    this.loadTechnicians();
    
    // Subscribe to real-time updates for this request
    this.wsService.joinRequestRoom(id);
    this.subscriptions.push(
      this.wsService.onRequestUpdated().subscribe((msg) => {
        if (msg.data.id === id) {
          this.loadRequest(id);
        }
      })
    );
  }

  ngOnDestroy(): void {
    const id = this.route.snapshot.params['id'];
    this.wsService.leaveRoom(`request-${id}`);
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadRequest(id: string): void {
    this.requestService.getById(id).subscribe({
      next: (data) => {
        this.request.set(data);
        this.selectedTechnicianId = data.assignedTo || null;
        this.selectedStatus = data.status;
        this.completionDate = new Date().toISOString().split('T')[0]; // Set default to today
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.router.navigate(['/requests']);
      },
    });
  }

  loadTechnicians(): void {
    this.userService.getTechniciansWithWorkload().subscribe({
      next: (data) => this.technicians.set(data),
    });
  }

  onTechnicianChange(newTechnicianId: string | null): void {
    console.log('Technician changed to:', newTechnicianId);
    if (!newTechnicianId || !this.request()) {
      return;
    }
    
    // Only call API if technician actually changed
    const currentAssigned = this.request()?.assignedTo;
    if (newTechnicianId === currentAssigned) {
      console.log('Same technician, skipping API call');
      return;
    }
    
    this.assignTechnician();
  }

  assignTechnician(): void {
    console.log('assignTechnician called', this.selectedTechnicianId);
    if (!this.selectedTechnicianId || !this.request()) {
      console.log('Early return - no technician or request');
      return;
    }

    console.log('Calling API to assign technician:', this.selectedTechnicianId);
    this.requestService.assignTechnician(this.request()!.id, this.selectedTechnicianId).subscribe({
      next: (data) => {
        console.log('Assignment successful:', data);
        this.request.set(data);
        this.loadTechnicians(); // Reload to update workload counts
        this.NotificationService.success('Technician assigned successfully');
      },
      error: (err) => {
        console.error('Assignment failed:', err);
        this.NotificationService.error('Failed to assign technician');
      }
    });
  }

  updateStatus(): void {
    if (!this.selectedStatus || !this.request()) return;

    // If changing to COMPLETED, send the completion date
    const completionDateTime = this.selectedStatus === Status.COMPLETED && this.completionDate
      ? new Date(this.completionDate).toISOString()
      : undefined;

    this.requestService.updateStatus(
      this.request()!.id, 
      this.selectedStatus,
      undefined,
      completionDateTime
    ).subscribe({
      next: (data) => {
        this.request.set(data);
        this.NotificationService.success('Status updated successfully');
      },
    });
  }

  openImageModal(): void {
    // Could implement a full-screen image modal here
    window.open(this.request()?.imageUrl || '', '_blank');
  }

  getPriorityBadgeClass(priority: Priority | undefined): string {
    if (!priority) return 'bg-secondary';
    const classes: Record<Priority, string> = {
      [Priority.LOW]: 'bg-success',
      [Priority.MEDIUM]: 'bg-info',
      [Priority.HIGH]: 'bg-warning text-dark',
      [Priority.CRITICAL]: 'bg-danger',
    };
    return classes[priority] || 'bg-secondary';
  }

  getStatusBadgeClass(status: Status | undefined): string {
    if (!status) return 'bg-secondary';
    const classes: Record<Status, string> = {
      [Status.OPEN]: 'bg-primary',
      [Status.IN_PROGRESS]: 'bg-warning text-dark',
      [Status.COMPLETED]: 'bg-success',
      [Status.CANCELED]: 'bg-secondary',
    };
    return classes[status] || 'bg-secondary';
  }

  formatStatus(status: Status | undefined): string {
    return status?.replace('_', ' ') || '';
  }

  getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  getRequestCreatedDate(): string {
    const createdAt = this.request()?.createdAt;
    if (!createdAt) return '';
    return new Date(createdAt).toISOString().split('T')[0];
  }
}
