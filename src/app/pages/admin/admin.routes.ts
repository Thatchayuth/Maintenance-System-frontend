import { Routes } from '@angular/router';

export const adminRoutes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
  },
  {
    path: 'users',
    loadComponent: () =>
      import('./admin-users/admin-users.component').then(m => m.AdminUsersComponent),
  },
  {
    path: 'machines',
    loadComponent: () =>
      import('./admin-machines/admin-machines.component').then(m => m.AdminMachinesComponent),
  },
  {
    path: 'requests',
    loadComponent: () =>
      import('./admin-requests/admin-requests.component').then(m => m.AdminRequestsComponent),
  },
  {
    path: 'logs',
    loadComponent: () =>
      import('./admin-logs/admin-logs.component').then(m => m.AdminLogsComponent),
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./admin-settings/admin-settings.component').then(m => m.AdminSettingsComponent),
  },
];
