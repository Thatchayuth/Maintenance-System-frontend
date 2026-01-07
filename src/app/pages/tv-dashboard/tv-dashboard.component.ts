import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { interval, Subscription } from 'rxjs';
import { MaintenanceRequestService, TvDashboardData } from '../../core/services/maintenance-request.service';
import { WebsocketService } from '../../core/services';
import { Priority, Status } from '../../models';

@Component({
  selector: 'app-tv-dashboard',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div class="tv-dashboard">
      <!-- Header -->
      <header class="dashboard-header">
        <div class="d-flex justify-content-between align-items-center">
          <div class="d-flex align-items-center gap-3">
            <i class="fas fa-tools fa-2x text-primary"></i>
            <h1 class="mb-0 fw-bold">Machine Maintenance Dashboard</h1>
          </div>
          <div class="d-flex align-items-center gap-4">
            <div class="live-indicator">
              <span class="live-dot"></span>
              <span>LIVE</span>
            </div>
            <div class="current-time">
              <i class="fas fa-clock me-2"></i>
              <span class="time-display">{{ currentTime() }}</span>
            </div>
          </div>
        </div>
      </header>

      @if (isLoading()) {
        <div class="loading-container">
          <div class="spinner-border text-primary" style="width: 4rem; height: 4rem;" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else if (dashboardData()) {
        <!-- Stats Cards -->
        <div class="stats-row">
          <div class="stat-card stat-total">
            <div class="stat-icon">
              <i class="fas fa-clipboard-list"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboardData()?.todayStats?.total || 0 }}</div>
              <div class="stat-label">Today's Requests</div>
            </div>
          </div>
          
          <div class="stat-card stat-open">
            <div class="stat-icon">
              <i class="fas fa-door-open"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboardData()?.todayStats?.open || 0 }}</div>
              <div class="stat-label">Open</div>
            </div>
          </div>
          
          <div class="stat-card stat-progress">
            <div class="stat-icon">
              <i class="fas fa-spinner"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboardData()?.todayStats?.inProgress || 0 }}</div>
              <div class="stat-label">In Progress</div>
            </div>
          </div>
          
          <div class="stat-card stat-completed">
            <div class="stat-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboardData()?.todayStats?.completed || 0 }}</div>
              <div class="stat-label">Completed</div>
            </div>
          </div>
          
          <div class="stat-card stat-canceled">
            <div class="stat-icon">
              <i class="fas fa-times-circle"></i>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ dashboardData()?.todayStats?.canceled || 0 }}</div>
              <div class="stat-label">Canceled</div>
            </div>
          </div>
        </div>

        <!-- Main Content -->
        <div class="main-content">
          <!-- Left Column -->
          <div class="left-column">
            <!-- Pending Requests -->
            <div class="dashboard-card pending-card">
              <div class="card-header">
                <i class="fas fa-exclamation-triangle text-warning me-2"></i>
                <h3>Pending Requests</h3>
                <span class="badge bg-warning text-dark ms-auto">{{ dashboardData()?.pendingRequests?.length || 0 }}</span>
              </div>
              <div class="card-body">
                @if (dashboardData()?.pendingRequests?.length) {
                  <div class="request-list">
                    @for (req of dashboardData()?.pendingRequests; track req.id) {
                      <div class="request-item">
                        <div class="request-info">
                          <div class="request-title">{{ req.title }}</div>
                          <div class="request-meta">
                            <span class="machine-name">
                              <i class="fas fa-cog me-1"></i>{{ req.machine?.name }}
                            </span>
                            <span class="badge" [class]="getPriorityBadgeClass(req.priority)">
                              {{ req.priority }}
                            </span>
                          </div>
                        </div>
                        <div class="request-time">
                          {{ getTimeAgo(req.createdAt) }}
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="empty-state">
                    <i class="fas fa-check-circle text-success"></i>
                    <p>No pending requests</p>
                  </div>
                }
              </div>
            </div>

            <!-- In Progress Requests -->
            <div class="dashboard-card progress-card">
              <div class="card-header">
                <i class="fas fa-wrench text-info me-2"></i>
                <h3>In Progress</h3>
                <span class="badge bg-info ms-auto">{{ dashboardData()?.inProgressRequests?.length || 0 }}</span>
              </div>
              <div class="card-body">
                @if (dashboardData()?.inProgressRequests?.length) {
                  <div class="request-list">
                    @for (req of dashboardData()?.inProgressRequests; track req.id) {
                      <div class="request-item">
                        <div class="request-info">
                          <div class="request-title">{{ req.title }}</div>
                          <div class="request-meta">
                            <span class="machine-name">
                              <i class="fas fa-cog me-1"></i>{{ req.machine?.name }}
                            </span>
                            <span class="technician">
                              <i class="fas fa-user-cog me-1"></i>{{ req.assignedToUser?.fullName || 'Unassigned' }}
                            </span>
                          </div>
                        </div>
                        <div class="request-time">
                          {{ getTimeAgo(req.createdAt) }}
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="empty-state">
                    <i class="fas fa-pause-circle text-secondary"></i>
                    <p>No tasks in progress</p>
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Center Column -->
          <div class="center-column">
            <!-- Weekly Chart -->
            <div class="dashboard-card chart-card">
              <div class="card-header">
                <i class="fas fa-chart-bar text-primary me-2"></i>
                <h3>Weekly Overview</h3>
              </div>
              <div class="card-body">
                <div class="chart-container">
                  @for (day of dashboardData()?.weeklyChart; track day.date) {
                    <div class="chart-day">
                      <div class="chart-bars">
                        <div class="chart-bar bar-completed" 
                             [style.height.px]="getBarHeight(day.completed)"
                             [title]="'Completed: ' + day.completed">
                          @if (day.completed > 0) {
                            <span class="bar-value">{{ day.completed }}</span>
                          }
                        </div>
                        <div class="chart-bar bar-open" 
                             [style.height.px]="getBarHeight(day.open)"
                             [title]="'Open: ' + day.open">
                          @if (day.open > 0) {
                            <span class="bar-value">{{ day.open }}</span>
                          }
                        </div>
                        <div class="chart-bar bar-canceled" 
                             [style.height.px]="getBarHeight(day.canceled)"
                             [title]="'Canceled: ' + day.canceled">
                          @if (day.canceled > 0) {
                            <span class="bar-value">{{ day.canceled }}</span>
                          }
                        </div>
                      </div>
                      <div class="chart-label">{{ formatChartDate(day.date) }}</div>
                    </div>
                  }
                </div>
                <div class="chart-legend">
                  <span class="legend-item"><span class="legend-color bg-success"></span> Completed</span>
                  <span class="legend-item"><span class="legend-color bg-primary"></span> Open</span>
                  <span class="legend-item"><span class="legend-color bg-secondary"></span> Canceled</span>
                </div>
              </div>
            </div>

            <!-- Downtime Summary -->
            <div class="dashboard-card downtime-card">
              <div class="card-header">
                <i class="fas fa-clock text-danger me-2"></i>
                <h3>Downtime Summary</h3>
              </div>
              <div class="card-body">
                <div class="downtime-stats">
                  <div class="downtime-stat">
                    <div class="downtime-value">{{ formatDuration(dashboardData()?.downtimeSummary?.totalDowntimeMinutes || 0) }}</div>
                    <div class="downtime-label">Total Downtime</div>
                  </div>
                  <div class="downtime-stat">
                    <div class="downtime-value">{{ formatDuration(dashboardData()?.downtimeSummary?.averageResolutionMinutes || 0) }}</div>
                    <div class="downtime-label">Avg Resolution Time</div>
                  </div>
                </div>
                
                @if (dashboardData()?.downtimeSummary?.requestsWithDowntime?.length) {
                  <div class="downtime-list">
                    <h5>Recent Resolutions</h5>
                    @for (req of dashboardData()?.downtimeSummary?.requestsWithDowntime?.slice(0, 5); track req.id) {
                      <div class="downtime-item">
                        <div class="downtime-info">
                          <span class="downtime-title">{{ req.title }}</span>
                          <span class="downtime-machine">{{ req.machineName }}</span>
                        </div>
                        <div class="downtime-time">
                          {{ formatDuration(req.downtimeMinutes) }}
                        </div>
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          </div>

          <!-- Right Column -->
          <div class="right-column">
            <!-- Technician Workload -->
            <div class="dashboard-card technician-card">
              <div class="card-header">
                <i class="fas fa-users-cog text-success me-2"></i>
                <h3>Technician Workload</h3>
              </div>
              <div class="card-body">
                @if (dashboardData()?.technicianWorkload?.length) {
                  <div class="technician-list">
                    @for (tech of dashboardData()?.technicianWorkload; track tech.technicianId) {
                      <div class="technician-item">
                        <div class="technician-avatar">
                          <i class="fas fa-user-circle"></i>
                        </div>
                        <div class="technician-info">
                          <div class="technician-name">{{ tech.technicianName }}</div>
                          <div class="technician-stats">
                            <span class="stat-badge bg-warning text-dark">
                              <i class="fas fa-spinner me-1"></i>{{ tech.inProgress }}
                            </span>
                            <span class="stat-badge bg-primary">
                              <i class="fas fa-door-open me-1"></i>{{ tech.open }}
                            </span>
                            <span class="stat-badge bg-success">
                              <i class="fas fa-check me-1"></i>{{ tech.completed }}
                            </span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="empty-state">
                    <i class="fas fa-users text-secondary"></i>
                    <p>No technician data</p>
                  </div>
                }
              </div>
            </div>

            <!-- Recent Completed -->
            <div class="dashboard-card completed-card">
              <div class="card-header">
                <i class="fas fa-trophy text-success me-2"></i>
                <h3>Recently Completed</h3>
              </div>
              <div class="card-body">
                @if (dashboardData()?.recentCompleted?.length) {
                  <div class="completed-list">
                    @for (req of dashboardData()?.recentCompleted; track req.id) {
                      <div class="completed-item">
                        <div class="completed-icon">
                          <i class="fas fa-check-circle text-success"></i>
                        </div>
                        <div class="completed-info">
                          <div class="completed-title">{{ req.title }}</div>
                          <div class="completed-meta">
                            <span>{{ req.machine?.name }}</span>
                            <span>{{ req.assignedToUser?.fullName }}</span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <div class="empty-state">
                    <i class="fas fa-inbox text-secondary"></i>
                    <p>No completed tasks today</p>
                  </div>
                }
              </div>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .tv-dashboard {
      min-height: 100vh;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
      color: #fff;
      padding: 1rem;
      font-family: 'Segoe UI', system-ui, sans-serif;
    }

    .dashboard-header {
      background: rgba(255,255,255,0.05);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      padding: 1rem 1.5rem;
      margin-bottom: 1rem;
    }

    .dashboard-header h1 {
      font-size: 1.75rem;
      color: #fff;
    }

    .live-indicator {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: rgba(40, 167, 69, 0.2);
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      color: #28a745;
    }

    .live-dot {
      width: 10px;
      height: 10px;
      background: #28a745;
      border-radius: 50%;
      animation: pulse 1.5s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.2); }
    }

    .current-time {
      font-size: 1.25rem;
      font-weight: 600;
      color: #fff;
    }

    .loading-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
    }

    /* Stats Row */
    .stats-row {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .stat-card {
      background: rgba(255,255,255,0.1);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      padding: 1.25rem;
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: transform 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-3px);
    }

    .stat-icon {
      width: 50px;
      height: 50px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .stat-total .stat-icon { background: rgba(108, 117, 125, 0.3); color: #adb5bd; }
    .stat-open .stat-icon { background: rgba(13, 110, 253, 0.3); color: #0d6efd; }
    .stat-progress .stat-icon { background: rgba(255, 193, 7, 0.3); color: #ffc107; }
    .stat-completed .stat-icon { background: rgba(25, 135, 84, 0.3); color: #198754; }
    .stat-canceled .stat-icon { background: rgba(220, 53, 69, 0.3); color: #dc3545; }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1;
    }

    .stat-label {
      font-size: 0.875rem;
      color: rgba(255,255,255,0.7);
      margin-top: 0.25rem;
    }

    /* Main Content */
    .main-content {
      display: grid;
      grid-template-columns: 1fr 1.2fr 1fr;
      gap: 1rem;
      height: calc(100vh - 200px);
    }

    .left-column, .center-column, .right-column {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .dashboard-card {
      background: rgba(255,255,255,0.08);
      backdrop-filter: blur(10px);
      border-radius: 12px;
      overflow: hidden;
      flex: 1;
      display: flex;
      flex-direction: column;
    }

    .card-header {
      display: flex;
      align-items: center;
      padding: 0.75rem 1rem;
      background: rgba(0,0,0,0.2);
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }

    .card-header h3 {
      margin: 0;
      font-size: 1rem;
      font-weight: 600;
    }

    .card-body {
      padding: 1rem;
      flex: 1;
      overflow-y: auto;
    }

    /* Request List */
    .request-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .request-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: rgba(255,255,255,0.05);
      border-radius: 8px;
      border-left: 3px solid #0d6efd;
    }

    .request-title {
      font-weight: 600;
      margin-bottom: 0.25rem;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 200px;
    }

    .request-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      color: rgba(255,255,255,0.6);
    }

    .request-time {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.5);
      white-space: nowrap;
    }

    /* Chart */
    .chart-container {
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      height: 150px;
      padding: 1rem 0;
    }

    .chart-day {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }

    .chart-bars {
      display: flex;
      gap: 4px;
      align-items: flex-end;
      height: 120px;
    }

    .chart-bar {
      width: 20px;
      border-radius: 4px 4px 0 0;
      min-height: 4px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      transition: height 0.5s ease;
    }

    .bar-value {
      font-size: 0.6rem;
      padding-top: 2px;
    }

    .bar-completed { background: #198754; }
    .bar-open { background: #0d6efd; }
    .bar-canceled { background: #6c757d; }

    .chart-label {
      font-size: 0.7rem;
      color: rgba(255,255,255,0.6);
    }

    .chart-legend {
      display: flex;
      justify-content: center;
      gap: 1.5rem;
      margin-top: 0.5rem;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
    }

    .legend-color {
      width: 12px;
      height: 12px;
      border-radius: 3px;
    }

    /* Downtime */
    .downtime-stats {
      display: flex;
      gap: 2rem;
      margin-bottom: 1rem;
    }

    .downtime-stat {
      text-align: center;
      flex: 1;
      padding: 1rem;
      background: rgba(220, 53, 69, 0.15);
      border-radius: 8px;
    }

    .downtime-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: #dc3545;
    }

    .downtime-label {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.6);
    }

    .downtime-list h5 {
      font-size: 0.875rem;
      margin-bottom: 0.5rem;
      color: rgba(255,255,255,0.8);
    }

    .downtime-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }

    .downtime-title {
      font-size: 0.875rem;
      font-weight: 500;
    }

    .downtime-machine {
      font-size: 0.75rem;
      color: rgba(255,255,255,0.5);
      margin-left: 0.5rem;
    }

    .downtime-time {
      font-weight: 600;
      color: #ffc107;
    }

    /* Technician */
    .technician-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .technician-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      background: rgba(255,255,255,0.05);
      border-radius: 8px;
    }

    .technician-avatar {
      font-size: 2rem;
      color: rgba(255,255,255,0.5);
    }

    .technician-name {
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .technician-stats {
      display: flex;
      gap: 0.5rem;
    }

    .stat-badge {
      font-size: 0.7rem;
      padding: 0.2rem 0.5rem;
      border-radius: 4px;
    }

    /* Completed */
    .completed-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .completed-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      background: rgba(25, 135, 84, 0.1);
      border-radius: 8px;
    }

    .completed-icon {
      font-size: 1.25rem;
    }

    .completed-title {
      font-weight: 500;
      font-size: 0.875rem;
    }

    .completed-meta {
      display: flex;
      gap: 0.5rem;
      font-size: 0.7rem;
      color: rgba(255,255,255,0.5);
    }

    /* Empty State */
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      color: rgba(255,255,255,0.5);
    }

    .empty-state i {
      font-size: 2rem;
      margin-bottom: 0.5rem;
    }

    /* Scrollbar */
    .card-body::-webkit-scrollbar {
      width: 4px;
    }

    .card-body::-webkit-scrollbar-track {
      background: rgba(255,255,255,0.05);
    }

    .card-body::-webkit-scrollbar-thumb {
      background: rgba(255,255,255,0.2);
      border-radius: 2px;
    }

    /* Responsive */
    @media (max-width: 1400px) {
      .main-content {
        grid-template-columns: 1fr 1fr;
      }
      .right-column {
        grid-column: span 2;
        flex-direction: row;
      }
      .right-column .dashboard-card {
        flex: 1;
      }
    }

    @media (max-width: 992px) {
      .stats-row {
        grid-template-columns: repeat(3, 1fr);
      }
      .main-content {
        grid-template-columns: 1fr;
        height: auto;
      }
      .right-column {
        grid-column: span 1;
        flex-direction: column;
      }
    }
  `]
})
export class TvDashboardComponent implements OnInit, OnDestroy {
  dashboardData = signal<TvDashboardData | null>(null);
  isLoading = signal(true);
  currentTime = signal('');

  private subscriptions: Subscription[] = [];
  private refreshInterval = 30000; // 30 seconds

  constructor(
    private requestService: MaintenanceRequestService,
    private wsService: WebsocketService
  ) {}

  ngOnInit(): void {
    // Connect WebSocket for realtime updates (no auth required)
    this.wsService.connect();
    
    this.loadDashboard();
    this.updateTime();

    // Update time every second
    this.subscriptions.push(
      interval(1000).subscribe(() => this.updateTime())
    );

    // Refresh data periodically as fallback
    this.subscriptions.push(
      interval(this.refreshInterval).subscribe(() => this.loadDashboard())
    );

    // Listen for real-time updates - reload immediately when changes occur
    this.subscriptions.push(
      this.wsService.onRequestCreated().subscribe(() => {
        console.log('TV Dashboard: New request created');
        this.loadDashboard();
      }),
      this.wsService.onRequestUpdated().subscribe(() => {
        console.log('TV Dashboard: Request updated');
        this.loadDashboard();
      }),
      this.wsService.onRequestAssigned().subscribe(() => {
        console.log('TV Dashboard: Request assigned');
        this.loadDashboard();
      }),
      this.wsService.onStatusChanged().subscribe(() => {
        console.log('TV Dashboard: Status changed');
        this.loadDashboard();
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  loadDashboard(): void {
    this.requestService.getTvDashboard().subscribe({
      next: (data) => {
        this.dashboardData.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      }
    });
  }

  updateTime(): void {
    const now = new Date();
    this.currentTime.set(now.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }) + ' - ' + now.toLocaleDateString('th-TH', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }));
  }

  getTimeAgo(dateString: string | Date): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  }

  formatDuration(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours < 24) return `${hours}h ${mins}m`;
    const days = Math.floor(hours / 24);
    const remainingHours = hours % 24;
    return `${days}d ${remainingHours}h`;
  }

  formatChartDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  }

  getBarHeight(value: number): number {
    const maxHeight = 100;
    const maxValue = Math.max(
      ...((this.dashboardData()?.weeklyChart || []).flatMap(d => [d.open, d.completed, d.canceled]))
    ) || 1;
    return Math.max(4, (value / maxValue) * maxHeight);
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
