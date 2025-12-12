import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MaintenanceRequestService, AuthService, MachineService, UserService } from '../../../core/services';
import { Priority, Status } from '../../../models';

interface DashboardStats {
  totalRequests: number;
  pendingRequests: number;
  completedRequests: number;
  inProgressRequests: number;
  totalMachines: number;
  activeMachines: number;
  totalUsers: number;
  totalTechnicians: number;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 mb-1">
            <i class="fas fa-tachometer-alt me-2 text-primary"></i>
            Admin Dashboard
          </h1>
          <p class="text-muted mb-0">Welcome back, {{ authService.currentUser()?.fullName }}</p>
        </div>
        <div>
          <button class="btn btn-primary" routerLink="/admin/requests">
            <i class="fas fa-clipboard-list me-2"></i>
            View All Requests
          </button>
        </div>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center align-items-center" style="min-height: 400px;">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else {
        <!-- Stats Cards Row 1 - Request Stats -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-secondary bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-clipboard-list fa-lg text-secondary"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Total Requests</p>
                    <h3 class="mb-0 fw-bold text-secondary">{{ stats()?.totalRequests || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-warning bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-clock fa-lg text-warning"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Pending</p>
                    <h3 class="mb-0 fw-bold text-warning">{{ stats()?.pendingRequests || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-info bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-spinner fa-lg text-info"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">In Progress</p>
                    <h3 class="mb-0 fw-bold text-info">{{ stats()?.inProgressRequests || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-success bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-check-circle fa-lg text-success"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Completed</p>
                    <h3 class="mb-0 fw-bold text-success">{{ stats()?.completedRequests || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Cards Row 2 - Resource Stats -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-primary bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-cogs fa-lg text-primary"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Total Machines</p>
                    <h3 class="mb-0 fw-bold text-primary">{{ stats()?.totalMachines || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-success bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-check fa-lg text-success"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Active Machines</p>
                    <h3 class="mb-0 fw-bold text-success">{{ stats()?.activeMachines || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-dark bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-users fa-lg text-dark"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Total Users</p>
                    <h3 class="mb-0 fw-bold text-dark">{{ stats()?.totalUsers || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-sm-6 col-lg-3">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="flex-shrink-0 me-3">
                    <div class="bg-info bg-opacity-10 rounded-circle p-3">
                      <i class="fas fa-hard-hat fa-lg text-info"></i>
                    </div>
                  </div>
                  <div class="flex-grow-1">
                    <p class="text-muted small mb-1">Technicians</p>
                    <h3 class="mb-0 fw-bold text-info">{{ stats()?.totalTechnicians || 0 }}</h3>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions & Overview -->
        <div class="row g-4">
          <!-- Quick Actions -->
          <div class="col-12 col-lg-6">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-header bg-transparent border-0 pb-0">
                <h5 class="card-title mb-0">
                  <i class="fas fa-bolt me-2 text-warning"></i>
                  Quick Actions
                </h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-6">
                    <a routerLink="/admin/requests" class="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center">
                      <i class="fas fa-clipboard-list fa-2x mb-2"></i>
                      <span>Manage Requests</span>
                    </a>
                  </div>
                  <div class="col-6">
                    <a routerLink="/admin/machines" class="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center">
                      <i class="fas fa-cogs fa-2x mb-2"></i>
                      <span>Manage Machines</span>
                    </a>
                  </div>
                  <div class="col-6">
                    <a routerLink="/admin/users" class="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center">
                      <i class="fas fa-users fa-2x mb-2"></i>
                      <span>Manage Users</span>
                    </a>
                  </div>
                  <div class="col-6">
                    <a routerLink="/admin/logs" class="btn btn-outline-primary w-100 py-3 d-flex flex-column align-items-center">
                      <i class="fas fa-history fa-2x mb-2"></i>
                      <span>View Logs</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- System Overview -->
          <div class="col-12 col-lg-6">
            <div class="card shadow-sm h-100 border-0 bg-primary text-white">
              <div class="card-body p-4">
                <div class="d-flex align-items-start">
                  <div class="flex-grow-1">
                    <h4 class="fw-bold mb-2">System Overview</h4>
                    <p class="opacity-75 mb-3">
                      You are logged in as <span class="badge bg-light text-primary">{{ authService.currentUser()?.role }}</span>
                    </p>
                    <p class="small opacity-75 mb-4">
                      Use this dashboard to monitor and manage the maintenance system.
                      Track requests, manage machines, and oversee all maintenance activities.
                    </p>
                    <div class="row g-3">
                      <div class="col-6">
                        <div class="bg-white bg-opacity-10 rounded p-3 text-center">
                          <i class="fas fa-chart-line fa-2x mb-2 opacity-75"></i>
                          <p class="small mb-0">Performance</p>
                          <p class="fw-bold mb-0">{{ getCompletionRate() }}%</p>
                        </div>
                      </div>
                      <div class="col-6">
                        <div class="bg-white bg-opacity-10 rounded p-3 text-center">
                          <i class="fas fa-tasks fa-2x mb-2 opacity-75"></i>
                          <p class="small mb-0">Active Tasks</p>
                          <p class="fw-bold mb-0">{{ (stats()?.pendingRequests || 0) + (stats()?.inProgressRequests || 0) }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="d-none d-md-block ms-4">
                    <i class="fas fa-tachometer-alt fa-5x opacity-25"></i>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Additional Info Row -->
        <div class="row g-4 mt-2">
          <div class="col-12 col-lg-4">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center py-4">
                <div class="bg-danger bg-opacity-10 rounded-circle p-4 d-inline-flex mb-3">
                  <i class="fas fa-exclamation-triangle fa-2x text-danger"></i>
                </div>
                <h5 class="card-title">Urgent Requests</h5>
                <h2 class="text-danger fw-bold">{{ urgentCount() }}</h2>
                <a routerLink="/admin/requests" [queryParams]="{priority: 'urgent'}" class="btn btn-sm btn-outline-danger mt-2">
                  View Urgent
                </a>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center py-4">
                <div class="bg-warning bg-opacity-10 rounded-circle p-4 d-inline-flex mb-3">
                  <i class="fas fa-clock fa-2x text-warning"></i>
                </div>
                <h5 class="card-title">Pending Approval</h5>
                <h2 class="text-warning fw-bold">{{ stats()?.pendingRequests || 0 }}</h2>
                <a routerLink="/admin/requests" [queryParams]="{status: 'pending'}" class="btn btn-sm btn-outline-warning mt-2">
                  Review Pending
                </a>
              </div>
            </div>
          </div>
          <div class="col-12 col-lg-4">
            <div class="card shadow-sm h-100 border-0">
              <div class="card-body text-center py-4">
                <div class="bg-success bg-opacity-10 rounded-circle p-4 d-inline-flex mb-3">
                  <i class="fas fa-calendar-check fa-2x text-success"></i>
                </div>
                <h5 class="card-title">Completed Today</h5>
                <h2 class="text-success fw-bold">{{ completedToday() }}</h2>
                <a routerLink="/admin/logs" class="btn btn-sm btn-outline-success mt-2">
                  View Logs
                </a>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .card {
      transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
    }
    .card:hover {
      transform: translateY(-2px);
      box-shadow: 0 0.5rem 1rem rgba(0, 0, 0, 0.15) !important;
    }
    .rounded-circle.p-3 {
      width: 56px;
      height: 56px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .rounded-circle.p-4 {
      width: 80px;
      height: 80px;
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  stats = signal<DashboardStats | null>(null);
  isLoading = signal(true);
  urgentCount = signal(0);
  completedToday = signal(0);

  constructor(
    public authService: AuthService,
    private requestService: MaintenanceRequestService,
    private machineService: MachineService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.isLoading.set(true);
    
    // Load request stats
    this.requestService.getStats().subscribe({
      next: (requestStats) => {
        this.stats.set({
          totalRequests: requestStats.total || 0,
          pendingRequests: requestStats.open || 0,
          completedRequests: requestStats.completed || 0,
          inProgressRequests: requestStats.inProgress || 0,
          totalMachines: 0,
          activeMachines: 0,
          totalUsers: 0,
          totalTechnicians: 0
        });
        this.loadAdditionalStats();
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  loadAdditionalStats(): void {
    // Load machine stats
    this.machineService.getAll().subscribe({
      next: (machines) => {
        const currentStats = this.stats();
        if (currentStats) {
          this.stats.set({
            ...currentStats,
            totalMachines: machines.length,
            activeMachines: machines.filter((m: any) => m.status === 'active').length
          });
        }
      }
    });

    // Load user stats
    this.userService.getAll().subscribe({
      next: (users) => {
        const currentStats = this.stats();
        if (currentStats) {
          this.stats.set({
            ...currentStats,
            totalUsers: users.length,
            totalTechnicians: users.filter((u: any) => u.role === 'technician').length
          });
        }
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });

    // Load urgent requests count
    this.requestService.getAll({ priority: Priority.CRITICAL, status: Status.OPEN }).subscribe({
      next: (requests) => {
        this.urgentCount.set(Array.isArray(requests) ? requests.length : 0);
      }
    });
  }

  getCompletionRate(): number {
    const total = this.stats()?.totalRequests || 0;
    const completed = this.stats()?.completedRequests || 0;
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  }
}
