import { Routes } from '@angular/router';
import { authGuard, roleGuard, guestGuard } from './core/guards';
import { Role } from './models';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./pages/reset-password/reset-password.component').then(m => m.ResetPasswordComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'tv-dashboard',
    loadComponent: () => import('./pages/tv-dashboard/tv-dashboard.component').then(m => m.TvDashboardComponent),
    // No auth required - public TV display
  },
  {
    path: '',
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then(m => m.MainLayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent),
      },
      {
        path: 'requests',
        loadComponent: () => import('./pages/requests/request-list/request-list.component').then(m => m.RequestListComponent),
      },
      {
        path: 'requests/create',
        loadComponent: () => import('./pages/requests/request-create/request-create.component').then(m => m.RequestCreateComponent),
      },
      {
        path: 'requests/:id',
        loadComponent: () => import('./pages/requests/request-detail/request-detail.component').then(m => m.RequestDetailComponent),
      },
      {
        path: 'machines',
        loadComponent: () => import('./pages/machines/machine-list/machine-list.component').then(m => m.MachineListComponent),
        canActivate: [roleGuard],
        data: { roles: [Role.ADMIN] },
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/users/user-list/user-list.component').then(m => m.UserListComponent),
        canActivate: [roleGuard],
        data: { roles: [Role.ADMIN] },
      },
      {
        path: 'workbench',
        loadComponent: () => import('./pages/workbench/workbench.component').then(m => m.WorkbenchComponent),
        canActivate: [roleGuard],
        data: { roles: [Role.TECHNICIAN, Role.ADMIN] },
      },
      // Admin Section
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: [Role.ADMIN] },
        children: [
          {
            path: '',
            redirectTo: 'dashboard',
            pathMatch: 'full',
          },
          {
            path: 'dashboard',
            loadComponent: () => import('./pages/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
          },
          {
            path: 'users',
            loadComponent: () => import('./pages/admin/admin-users/admin-users.component').then(m => m.AdminUsersComponent),
          },
          {
            path: 'machines',
            loadComponent: () => import('./pages/admin/admin-machines/admin-machines.component').then(m => m.AdminMachinesComponent),
          },
          {
            path: 'requests',
            loadComponent: () => import('./pages/admin/admin-requests/admin-requests.component').then(m => m.AdminRequestsComponent),
          },
          {
            path: 'logs',
            loadComponent: () => import('./pages/admin/admin-logs/admin-logs.component').then(m => m.AdminLogsComponent),
          },
          {
            path: 'settings',
            loadComponent: () => import('./pages/admin/admin-settings/admin-settings.component').then(m => m.AdminSettingsComponent),
          },
        ],
      },
    ],
  },
  {
    path: '**',
    redirectTo: '/dashboard',
  },
];
