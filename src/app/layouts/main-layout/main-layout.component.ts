import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService, WebsocketService, NotificationService, PushNotificationService } from '../../core/services';
import { Role } from '../../models';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
  ],
  template: `
    <div class="d-flex" id="wrapper">
      <!-- Sidebar -->
      <div class="sidebar bg-dark" [class.show]="sidebarOpen" id="sidebar-wrapper">
        <div class="sidebar-heading border-bottom border-secondary px-3 py-3">
          <h5 class="mb-0 text-white fw-bold">
            <i class="fas fa-tools me-2"></i>
            Maintenance System
          </h5>
        </div>
        
        <div class="list-group list-group-flush sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" 
             class="list-group-item list-group-item-action bg-dark text-light border-0">
            <i class="fas fa-tachometer-alt me-3"></i>
            Dashboard
          </a>

          <a routerLink="/requests" routerLinkActive="active"
             class="list-group-item list-group-item-action bg-dark text-light border-0">
            <i class="fas fa-clipboard-list me-3"></i>
            Requests
          </a>

          @if (authService.isTechnician() || authService.isAdmin()) {
            <a routerLink="/workbench" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-hard-hat me-3"></i>
              Workbench
            </a>
          }

          @if (authService.isAdmin()) {
            <div class="sidebar-divider border-top border-secondary my-2"></div>
            <div class="px-3 py-2 text-uppercase text-secondary small fw-semibold">
              Administration
            </div>

            <a routerLink="/admin/dashboard" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-shield-alt me-3"></i>
              Admin Dashboard
            </a>

            <a routerLink="/admin/users" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-users me-3"></i>
              จัดการผู้ใช้
            </a>

            <a routerLink="/admin/machines" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-cogs me-3"></i>
              จัดการเครื่องจักร
            </a>

            <a routerLink="/admin/requests" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-tasks me-3"></i>
              จัดการคำขอซ่อม
            </a>

            <a routerLink="/admin/logs" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-history me-3"></i>
              บันทึกการซ่อม
            </a>

            <a routerLink="/admin/settings" routerLinkActive="active"
               class="list-group-item list-group-item-action bg-dark text-light border-0">
              <i class="fas fa-cog me-3"></i>
              ตั้งค่าระบบ
            </a>

            <div class="sidebar-divider border-top border-secondary my-2"></div>
            
            <a routerLink="/tv-dashboard" 
               class="list-group-item list-group-item-action bg-dark text-light border-0"
               target="_blank">
              <i class="fas fa-tv me-3"></i>
              TV Dashboard
              <i class="fas fa-external-link-alt ms-2 small"></i>
            </a>
          }
        </div>
      </div>

      <!-- Page content wrapper -->
      <div id="page-content-wrapper" class="flex-grow-1">
        <!-- Top navigation -->
        <nav class="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
          <div class="container-fluid">
            <!-- Hamburger toggle -->
            <button class="btn btn-link text-dark me-3" (click)="toggleSidebar()">
              <i class="fas fa-bars fa-lg"></i>
            </button>

            <span class="navbar-brand mb-0 h6 fw-semibold">Machine Maintenance</span>

            <!-- Right side items -->
            <div class="d-flex align-items-center ms-auto">
              <!-- Connection status -->
              <div class="d-flex align-items-center me-4">
                <span class="status-dot me-2" [class.bg-success]="wsService.isConnected()" [class.bg-danger]="!wsService.isConnected()"></span>
                <span class="small text-muted d-none d-md-inline">{{ wsService.isConnected() ? 'Connected' : 'Disconnected' }}</span>
              </div>

              <!-- User dropdown -->
              <div class="dropdown">
                <button class="btn btn-link text-dark dropdown-toggle d-flex align-items-center text-decoration-none" 
                        type="button" 
                        id="userDropdown" 
                        data-bs-toggle="dropdown" 
                        aria-expanded="false"
                        (click)="toggleUserMenu($event)">
                  <i class="fas fa-user-circle fa-lg me-2"></i>
                  <span class="d-none d-md-inline">{{ authService.currentUser()?.fullName }}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow" 
                    [class.show]="userMenuOpen" 
                    aria-labelledby="userDropdown">
                  <li class="px-3 py-2 border-bottom">
                    <p class="mb-0 fw-semibold">{{ authService.currentUser()?.fullName }}</p>
                    <p class="mb-0 small text-muted">{{ authService.currentUser()?.role }}</p>
                  </li>
                  <li>
                    <a class="dropdown-item" routerLink="/profile" (click)="closeUserMenu()">
                      <i class="fas fa-user me-2"></i>
                      My Profile
                    </a>
                  </li>
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <a class="dropdown-item text-danger" href="javascript:void(0)" (click)="logout()">
                      <i class="fas fa-sign-out-alt me-2"></i>
                      Logout
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </nav>

        <!-- Main content -->
        <main class="p-4 bg-light min-vh-100">
          <router-outlet></router-outlet>
        </main>
      </div>

      <!-- Overlay for mobile -->
      @if (sidebarOpen) {
        <div class="sidebar-overlay d-lg-none" (click)="closeSidebar()"></div>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
    }

    #wrapper {
      min-height: 100vh;
    }

    /* Sidebar styles */
    .sidebar {
      width: 250px;
      min-height: 100vh;
      position: fixed;
      left: 0;
      top: 0;
      z-index: 1040;
      transition: transform 0.3s ease-in-out;
      background-color: #1e293b !important;
    }

    .sidebar-heading {
      background-color: #0f172a;
    }

    .sidebar-nav {
      padding: 0.5rem;
    }

    .sidebar-nav .list-group-item {
      padding: 0.75rem 1rem;
      border-radius: 0.5rem;
      margin-bottom: 0.25rem;
      transition: all 0.2s ease;
      background-color: transparent !important;
    }

    .sidebar-nav .list-group-item:hover {
      background-color: rgba(255, 255, 255, 0.1) !important;
    }

    .sidebar-nav .list-group-item.active {
      background-color: rgba(59, 130, 246, 0.3) !important;
      color: #60a5fa !important;
      font-weight: 500;
    }

    .sidebar-nav .list-group-item i {
      width: 20px;
      text-align: center;
    }

    /* Page content wrapper */
    #page-content-wrapper {
      margin-left: 250px;
      transition: margin-left 0.3s ease-in-out;
      min-height: 100vh;
    }

    /* Status dot */
    .status-dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      display: inline-block;
    }

    /* User dropdown */
    .dropdown-menu {
      min-width: 200px;
    }

    /* Sidebar overlay for mobile */
    .sidebar-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      z-index: 1030;
    }

    /* Mobile responsive */
    @media (max-width: 991.98px) {
      .sidebar {
        transform: translateX(-100%);
      }

      .sidebar.show {
        transform: translateX(0);
      }

      #page-content-wrapper {
        margin-left: 0;
      }
    }

    /* Navbar styling */
    .navbar {
      border-bottom: 1px solid #e5e7eb;
    }

    .navbar .btn-link {
      padding: 0.5rem;
    }

    .navbar .btn-link:hover {
      color: #3b82f6 !important;
    }

    /* Dropdown styles */
    .dropdown-item {
      padding: 0.5rem 1rem;
    }

    .dropdown-item:hover {
      background-color: #f3f4f6;
    }

    .dropdown-item.text-danger:hover {
      background-color: #fef2f2;
    }
  `],
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  sidebarOpen = true;
  userMenuOpen = false;

  constructor(
    public authService: AuthService,
    public wsService: WebsocketService,
    private NotificationService: NotificationService,
    private pushNotificationService: PushNotificationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check screen size on init
    this.checkScreenSize();
    window.addEventListener('resize', this.checkScreenSize.bind(this));

    // Close user menu when clicking outside
    document.addEventListener('click', this.onDocumentClick.bind(this));

    // Connect to WebSocket
    this.wsService.connect();

    // Subscribe to real-time events
    this.subscriptions.push(
      this.wsService.onRequestCreated().subscribe((msg) => {
        this.NotificationService.info('New maintenance request created');
      }),
      this.wsService.onStatusChanged().subscribe((msg) => {
        this.NotificationService.info(`Request status changed to ${msg.data.newStatus}`);
      }),
      this.wsService.onNewAssignment().subscribe((msg) => {
        this.NotificationService.success('New request assigned to you!');
      })
    );

    // Join technician room if user is a technician
    const user = this.authService.currentUser();
    if (user && (user.role === Role.TECHNICIAN || user.role === Role.ADMIN)) {
      this.wsService.joinTechnicianRoom(user.id);
    }

    // Initialize push notifications
    this.initPushNotifications();
  }

  private checkScreenSize(): void {
    if (window.innerWidth < 992) {
      this.sidebarOpen = false;
    } else {
      this.sidebarOpen = true;
    }
  }

  private onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.dropdown')) {
      this.userMenuOpen = false;
    }
  }

  private initPushNotifications(): void {
    // Check if push notifications are supported
    if (!this.pushNotificationService.isSupported()) {
      console.log('Push notifications not supported');
      return;
    }

    // Subscribe to push notifications if permission is granted or ask for permission
    this.pushNotificationService.subscribe().subscribe({
      next: (response) => {
        console.log('Push notification subscribed:', response);
        this.NotificationService.success('เปิดใช้งานการแจ้งเตือน Desktop แล้ว');
      },
      error: (error) => {
        if (error.message === 'Notification permission denied') {
          console.log('User denied notification permission');
        } else {
          console.error('Failed to subscribe to push notifications:', error);
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.wsService.disconnect();
    window.removeEventListener('resize', this.checkScreenSize.bind(this));
    document.removeEventListener('click', this.onDocumentClick.bind(this));
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    if (window.innerWidth < 992) {
      this.sidebarOpen = false;
    }
  }

  toggleUserMenu(event: Event): void {
    event.stopPropagation();
    this.userMenuOpen = !this.userMenuOpen;
  }

  closeUserMenu(): void {
    this.userMenuOpen = false;
  }

  logout(): void {
    this.userMenuOpen = false;
    this.authService.logout();
  }
}
