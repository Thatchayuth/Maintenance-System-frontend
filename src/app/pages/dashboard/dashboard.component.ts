import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MaintenanceRequestService, AuthService } from '../../core/services';
import { RequestStats } from '../../models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h3 mb-0 fw-bold">Dashboard</h1>
        <a routerLink="/requests/create" class="btn btn-primary">
          <i class="fas fa-plus me-2"></i>
          New Request
        </a>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center align-items-center" style="height: 16rem;">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else {
        <!-- Stats Cards -->
        <div class="row g-3 mb-4">
          <div class="col-12 col-md-6 col-lg">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="rounded-circle bg-secondary bg-opacity-10 p-3 me-3">
                    <i class="fas fa-clipboard-list text-secondary fs-5"></i>
                  </div>
                  <div>
                    <p class="text-muted small mb-0">Total Requests</p>
                    <p class="h4 fw-bold text-dark mb-0">{{ stats()?.total || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-6 col-lg">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="rounded-circle bg-primary bg-opacity-10 p-3 me-3">
                    <i class="fas fa-folder-open text-primary fs-5"></i>
                  </div>
                  <div>
                    <p class="text-muted small mb-0">Open</p>
                    <p class="h4 fw-bold text-primary mb-0">{{ stats()?.open || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-6 col-lg">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="rounded-circle bg-warning bg-opacity-10 p-3 me-3">
                    <i class="fas fa-clock text-warning fs-5"></i>
                  </div>
                  <div>
                    <p class="text-muted small mb-0">In Progress</p>
                    <p class="h4 fw-bold text-warning mb-0">{{ stats()?.inProgress || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-6 col-lg">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="rounded-circle bg-success bg-opacity-10 p-3 me-3">
                    <i class="fas fa-check-circle text-success fs-5"></i>
                  </div>
                  <div>
                    <p class="text-muted small mb-0">Completed</p>
                    <p class="h4 fw-bold text-success mb-0">{{ stats()?.completed || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="col-12 col-md-6 col-lg">
            <div class="card shadow-sm h-100">
              <div class="card-body">
                <div class="d-flex align-items-center">
                  <div class="rounded-circle bg-danger bg-opacity-10 p-3 me-3">
                    <i class="fas fa-times-circle text-danger fs-5"></i>
                  </div>
                  <div>
                    <p class="text-muted small mb-0">Canceled</p>
                    <p class="h4 fw-bold text-danger mb-0">{{ stats()?.canceled || 0 }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="row g-4">
          <!-- Quick Actions Card -->
          <div class="col-12 col-lg-6">
            <div class="card shadow-sm h-100">
              <div class="card-header bg-white">
                <h5 class="card-title mb-0 fw-semibold">Quick Actions</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-6">
                    <a routerLink="/requests" class="btn btn-outline-primary w-100 py-4 d-flex flex-column align-items-center">
                      <i class="fas fa-list fs-4 mb-2"></i>
                      <span>View All Requests</span>
                    </a>
                  </div>
                  <div class="col-6">
                    <a routerLink="/requests/create" class="btn btn-outline-primary w-100 py-4 d-flex flex-column align-items-center">
                      <i class="fas fa-plus-circle fs-4 mb-2"></i>
                      <span>Create Request</span>
                    </a>
                  </div>
                  @if (authService.isTechnician() || authService.isAdmin()) {
                    <div class="col-6">
                      <a routerLink="/workbench" class="btn btn-outline-secondary w-100 py-4 d-flex flex-column align-items-center">
                        <i class="fas fa-hard-hat fs-4 mb-2"></i>
                        <span>My Workbench</span>
                      </a>
                    </div>
                  }
                  @if (authService.isAdmin()) {
                    <div class="col-6">
                      <a routerLink="/machines" class="btn btn-outline-secondary w-100 py-4 d-flex flex-column align-items-center">
                        <i class="fas fa-cogs fs-4 mb-2"></i>
                        <span>Manage Machines</span>
                      </a>
                    </div>
                  }
                </div>
              </div>
            </div>
          </div>

          <!-- Welcome Card -->
          <div class="col-12 col-lg-6">
            <div class="card shadow-sm h-100 bg-primary text-white">
              <div class="card-body p-4">
                <h2 class="h4 fw-bold mb-2">
                  Welcome, {{ authService.currentUser()?.fullName }}!
                </h2>
                <p class="text-white-50 mb-3">
                  You are logged in as {{ authService.currentUser()?.role }}
                </p>
                <div class="d-flex align-items-center gap-3">
                  <i class="fas fa-wrench fs-1 opacity-25"></i>
                  <p class="small opacity-75 mb-0">
                    Use this system to manage machine maintenance requests efficiently.
                    Create new requests, track progress, and ensure timely resolution.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  stats = signal<RequestStats | null>(null);
  isLoading = signal(true);

  constructor(
    public authService: AuthService,
    private requestService: MaintenanceRequestService
  ) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.requestService.getStats().subscribe({
      next: (data) => {
        this.stats.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }
}
