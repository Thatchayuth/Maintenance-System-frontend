import { Component, OnInit, signal, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { MaintenanceRequestService, AuthService, WebsocketService, NotificationService } from '../../core/services';
import { MaintenanceRequest, Status, Priority } from '../../models';

@Component({
  selector: 'app-workbench',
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
        <div>
          <h1 class="h3 mb-1">
            <i class="fas fa-hard-hat text-primary me-2"></i>
            My Workbench
          </h1>
          <p class="text-muted mb-0">Manage your assigned maintenance tasks</p>
        </div>
        <button class="btn btn-outline-primary" (click)="loadMyTasks()">
          <i class="fas fa-sync me-1"></i> Refresh
        </button>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center align-items-center" style="height: 300px;">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else {
        <!-- Stats Cards -->
        <div class="row g-3 mb-4">
          <div class="col-md-3 col-sm-6">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center">
                <div class="rounded-circle bg-primary bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style="width: 50px; height: 50px;">
                  <i class="fas fa-clipboard-list text-primary fa-lg"></i>
                </div>
                <h3 class="mb-1">{{ totalAssigned() }}</h3>
                <p class="text-muted small mb-0">Total Assigned</p>
              </div>
            </div>
          </div>

          <div class="col-md-3 col-sm-6">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center">
                <div class="rounded-circle bg-warning bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style="width: 50px; height: 50px;">
                  <i class="fas fa-clock text-warning fa-lg"></i>
                </div>
                <h3 class="mb-1 text-warning">{{ openTasks() }}</h3>
                <p class="text-muted small mb-0">Open</p>
              </div>
            </div>
          </div>

          <div class="col-md-3 col-sm-6">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center">
                <div class="rounded-circle bg-info bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style="width: 50px; height: 50px;">
                  <i class="fas fa-wrench text-info fa-lg"></i>
                </div>
                <h3 class="mb-1 text-info">{{ inProgressTasks() }}</h3>
                <p class="text-muted small mb-0">In Progress</p>
              </div>
            </div>
          </div>

          <div class="col-md-3 col-sm-6">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center">
                <div class="rounded-circle bg-success bg-opacity-10 d-inline-flex align-items-center justify-content-center mb-3" style="width: 50px; height: 50px;">
                  <i class="fas fa-check-circle text-success fa-lg"></i>
                </div>
                <h3 class="mb-1 text-success">{{ completedTasks() }}</h3>
                <p class="text-muted small mb-0">Completed</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Tabs Navigation -->
        <div class="card shadow-sm">
          <div class="card-header bg-white border-bottom-0 pt-3">
            <ul class="nav nav-tabs card-header-tabs" role="tablist">
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'open'" (click)="activeTab.set('open')" type="button">
                  <i class="fas fa-folder-open me-1"></i>
                  Open Tasks
                  <span class="badge bg-warning ms-1">{{ openTasks() }}</span>
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'progress'" (click)="activeTab.set('progress')" type="button">
                  <i class="fas fa-spinner me-1"></i>
                  In Progress
                  <span class="badge bg-info ms-1">{{ inProgressTasks() }}</span>
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'completed'" (click)="activeTab.set('completed')" type="button">
                  <i class="fas fa-check-double me-1"></i>
                  Completed
                  <span class="badge bg-success ms-1">{{ completedTasks() }}</span>
                </button>
              </li>
            </ul>
          </div>
          <div class="card-body">
            <div class="tab-content">
              <!-- Open Tasks Tab -->
              @if (activeTab() === 'open') {
              <div class="tab-pane fade show active" role="tabpanel">
                @if (getTasksByStatus('OPEN').length > 0) {
                  <div class="row g-3">
                    @for (task of getTasksByStatus('OPEN'); track task.id) {
                      <div class="col-12">
                        <ng-container *ngTemplateOutlet="taskCard; context: { task: task }"></ng-container>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="text-center py-5 text-muted">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p class="mb-0">No open tasks</p>
                  </div>
                }
              </div>
              }

              <!-- In Progress Tab -->
              @if (activeTab() === 'progress') {
              <div class="tab-pane fade show active" role="tabpanel">
                @if (getTasksByStatus('IN_PROGRESS').length > 0) {
                  <div class="row g-3">
                    @for (task of getTasksByStatus('IN_PROGRESS'); track task.id) {
                      <div class="col-12">
                        <ng-container *ngTemplateOutlet="taskCard; context: { task: task }"></ng-container>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="text-center py-5 text-muted">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p class="mb-0">No tasks in progress</p>
                  </div>
                }
              </div>
              }

              <!-- Completed Tab -->
              @if (activeTab() === 'completed') {
              <div class="tab-pane fade show active" role="tabpanel">
                @if (getTasksByStatus('COMPLETED').length > 0) {
                  <div class="row g-3">
                    @for (task of getTasksByStatus('COMPLETED'); track task.id) {
                      <div class="col-12">
                        <ng-container *ngTemplateOutlet="taskCard; context: { task: task }"></ng-container>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="text-center py-5 text-muted">
                    <i class="fas fa-inbox fa-3x mb-3"></i>
                    <p class="mb-0">No completed tasks</p>
                  </div>
                }
              </div>
              }
            </div>
          </div>
        </div>

        <!-- Task Card Template -->
        <ng-template #taskCard let-task="task">
          <div class="card border hover-shadow">
            <div class="card-body">
              <div class="row align-items-center">
                <div class="col-md-8">
                  <div class="d-flex align-items-center gap-2 mb-2">
                    <span class="badge" [ngClass]="getPriorityBadgeClass(task.priority)">
                      {{ task.priority }}
                    </span>
                    <span class="text-muted">•</span>
                    <span class="text-muted small">
                      <i class="fas fa-cog me-1"></i>{{ task.machine?.name }}
                    </span>
                  </div>
                  <h5 class="mb-1">
                    <a [routerLink]="['/requests', task.id]" class="text-decoration-none text-dark stretched-link-custom">
                      {{ task.title }}
                    </a>
                  </h5>
                  <p class="text-muted small mb-2 text-truncate-2">{{ task.description }}</p>
                  <div class="d-flex flex-wrap gap-3 text-muted small">
                    <span>
                      <i class="fas fa-calendar-alt me-1"></i>
                      {{ task.createdAt | date:'shortDate' }}
                    </span>
                    <span>
                      <i class="fas fa-user me-1"></i>
                      {{ task.requestedByUser?.fullName }}
                    </span>
                  </div>
                </div>
                <div class="col-md-4 text-md-end mt-3 mt-md-0">
                  <div class="d-flex flex-column gap-2 align-items-md-end">
                    @if (task.status === 'OPEN') {
                      <button class="btn btn-primary btn-sm" (click)="startTask(task); $event.stopPropagation()">
                        <i class="fas fa-play me-1"></i> Start
                      </button>
                    } @else if (task.status === 'IN_PROGRESS') {
                      <button class="btn btn-success btn-sm" (click)="completeTask(task); $event.stopPropagation()">
                        <i class="fas fa-check me-1"></i> Complete
                      </button>
                    }
                    <a [routerLink]="['/requests', task.id]" class="btn btn-outline-secondary btn-sm">
                      <i class="fas fa-eye me-1"></i> View
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ng-template>
      }
    </div>
  `,
  styles: [`
    .text-truncate-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    
    .hover-shadow {
      transition: box-shadow 0.2s ease-in-out;
    }
    
    .hover-shadow:hover {
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.1) !important;
    }
    
    .nav-tabs .nav-link {
      color: #6c757d;
      border: none;
      padding: 0.75rem 1rem;
    }
    
    .nav-tabs .nav-link.active {
      color: #0d6efd;
      border-bottom: 2px solid #0d6efd;
      background: transparent;
    }
    
    .nav-tabs .nav-link:hover:not(.active) {
      border-color: transparent;
      color: #0d6efd;
    }
  `],
})
export class WorkbenchComponent implements OnInit, OnDestroy {
  tasks = signal<MaintenanceRequest[]>([]);
  isLoading = signal(true);
  activeTab = signal<'open' | 'progress' | 'completed'>('open');
  
  private subscriptions: Subscription[] = [];

  constructor(
    private requestService: MaintenanceRequestService,
    private authService: AuthService,
    private wsService: WebsocketService,
    private NotificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadMyTasks();
    
    // Subscribe to real-time updates
    this.subscriptions.push(
      this.wsService.onRequestUpdated().subscribe(() => {
        this.loadMyTasks();
      }),
      this.wsService.onNewAssignment().subscribe(() => {
        this.loadMyTasks();
        this.NotificationService.info('New task assigned to you!');
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadMyTasks(): void {
    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    this.requestService.getMyAssignments().subscribe({
      next: (data) => {
        this.tasks.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  getTasksByStatus(status: string): MaintenanceRequest[] {
    return this.tasks().filter(t => t.status === status);
  }

  totalAssigned = () => this.tasks().length;
  openTasks = () => this.getTasksByStatus('OPEN').length;
  inProgressTasks = () => this.getTasksByStatus('IN_PROGRESS').length;
  completedTasks = () => this.getTasksByStatus('COMPLETED').length;

  startTask(task: MaintenanceRequest): void {
    this.requestService.updateStatus(task.id, Status.IN_PROGRESS).subscribe({
      next: () => {
        this.NotificationService.success('Task started');
        this.loadMyTasks();
      },
    });
  }

  completeTask(task: MaintenanceRequest): void {
    this.requestService.updateStatus(task.id, Status.COMPLETED).subscribe({
      next: () => {
        this.NotificationService.success('Task completed');
        this.loadMyTasks();
      },
    });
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
}
