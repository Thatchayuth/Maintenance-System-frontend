import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

interface SystemSettings {
  general: {
    systemName: string;
    companyName: string;
    timezone: string;
    dateFormat: string;
    language: string;
    maintenanceMode: boolean;
  };
  security: {
    sessionTimeout: number;
    maxLoginAttempts: number;
    passwordMinLength: number;
    requireSpecialChar: boolean;
    requireNumbers: boolean;
    twoFactorAuth: boolean;
  };
  notifications: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
    notifyOnNewRequest: boolean;
    notifyOnStatusChange: boolean;
    notifyOnAssignment: boolean;
    dailyDigest: boolean;
  };
}

@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="container-fluid py-4">
      <!-- Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 class="mb-1">
            <i class="fas fa-cog me-2 text-primary"></i>System Settings
          </h2>
          <p class="text-muted mb-0">Configure system preferences and options</p>
        </div>
        <button class="btn btn-primary" (click)="saveAllSettings()" [disabled]="saving">
          <i class="fas fa-save me-2"></i>
          {{ saving ? 'Saving...' : 'Save All Settings' }}
        </button>
      </div>

      <!-- Success/Error Alert -->
      <div *ngIf="saveMessage" class="alert" [ngClass]="saveSuccess ? 'alert-success' : 'alert-danger'" role="alert">
        <i class="fas" [ngClass]="saveSuccess ? 'fa-check-circle' : 'fa-exclamation-circle'" class="me-2"></i>
        {{ saveMessage }}
        <button type="button" class="btn-close float-end" (click)="saveMessage = ''"></button>
      </div>

      <!-- Settings Tabs -->
      <div class="card shadow-sm">
        <div class="card-header bg-white">
          <ul class="nav nav-tabs card-header-tabs" role="tablist">
            <li class="nav-item" role="presentation">
              <button class="nav-link" [class.active]="activeTab === 'general'" 
                      (click)="activeTab = 'general'" type="button">
                <i class="fas fa-building me-2"></i>General
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" [class.active]="activeTab === 'security'" 
                      (click)="activeTab = 'security'" type="button">
                <i class="fas fa-shield-alt me-2"></i>Security
              </button>
            </li>
            <li class="nav-item" role="presentation">
              <button class="nav-link" [class.active]="activeTab === 'notifications'" 
                      (click)="activeTab = 'notifications'" type="button">
                <i class="fas fa-bell me-2"></i>Notifications
              </button>
            </li>
          </ul>
        </div>

        <div class="card-body">
          <div class="tab-content">
            <!-- General Settings Tab -->
            <div class="tab-pane fade" [class.show]="activeTab === 'general'" [class.active]="activeTab === 'general'">
              <div class="row">
                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-sliders-h me-2 text-secondary"></i>Basic Configuration
                  </h5>
                  
                  <div class="mb-3">
                    <label for="systemName" class="form-label">System Name</label>
                    <input type="text" class="form-control" id="systemName" 
                           [(ngModel)]="settings.general.systemName" placeholder="Enter system name">
                  </div>

                  <div class="mb-3">
                    <label for="companyName" class="form-label">Company Name</label>
                    <input type="text" class="form-control" id="companyName" 
                           [(ngModel)]="settings.general.companyName" placeholder="Enter company name">
                  </div>

                  <div class="mb-3">
                    <label for="timezone" class="form-label">Timezone</label>
                    <select class="form-select" id="timezone" [(ngModel)]="settings.general.timezone">
                      <option value="UTC">UTC</option>
                      <option value="America/New_York">Eastern Time (ET)</option>
                      <option value="America/Chicago">Central Time (CT)</option>
                      <option value="America/Denver">Mountain Time (MT)</option>
                      <option value="America/Los_Angeles">Pacific Time (PT)</option>
                      <option value="Europe/London">London (GMT)</option>
                      <option value="Europe/Paris">Paris (CET)</option>
                      <option value="Asia/Tokyo">Tokyo (JST)</option>
                      <option value="Asia/Bangkok">Bangkok (ICT)</option>
                    </select>
                  </div>
                </div>

                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-globe me-2 text-secondary"></i>Regional Settings
                  </h5>

                  <div class="mb-3">
                    <label for="dateFormat" class="form-label">Date Format</label>
                    <select class="form-select" id="dateFormat" [(ngModel)]="settings.general.dateFormat">
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div class="mb-3">
                    <label for="language" class="form-label">Language</label>
                    <select class="form-select" id="language" [(ngModel)]="settings.general.language">
                      <option value="en">English</option>
                      <option value="es">Spanish</option>
                      <option value="fr">French</option>
                      <option value="de">German</option>
                      <option value="th">Thai</option>
                    </select>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="maintenanceMode" 
                             [(ngModel)]="settings.general.maintenanceMode">
                      <label class="form-check-label" for="maintenanceMode">
                        <i class="fas fa-tools me-2"></i>Maintenance Mode
                      </label>
                    </div>
                    <small class="text-muted">Enable to restrict access during system maintenance</small>
                  </div>
                </div>
              </div>
            </div>

            <!-- Security Settings Tab -->
            <div class="tab-pane fade" [class.show]="activeTab === 'security'" [class.active]="activeTab === 'security'">
              <div class="row">
                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-clock me-2 text-secondary"></i>Session Settings
                  </h5>

                  <div class="mb-3">
                    <label for="sessionTimeout" class="form-label">Session Timeout (minutes)</label>
                    <input type="number" class="form-control" id="sessionTimeout" 
                           [(ngModel)]="settings.security.sessionTimeout" min="5" max="480">
                    <small class="text-muted">Auto-logout after inactivity (5-480 minutes)</small>
                  </div>

                  <div class="mb-3">
                    <label for="maxLoginAttempts" class="form-label">Max Login Attempts</label>
                    <input type="number" class="form-control" id="maxLoginAttempts" 
                           [(ngModel)]="settings.security.maxLoginAttempts" min="3" max="10">
                    <small class="text-muted">Account locks after failed attempts</small>
                  </div>
                </div>

                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-key me-2 text-secondary"></i>Password Policy
                  </h5>

                  <div class="mb-3">
                    <label for="passwordMinLength" class="form-label">Minimum Password Length</label>
                    <input type="number" class="form-control" id="passwordMinLength" 
                           [(ngModel)]="settings.security.passwordMinLength" min="6" max="32">
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="requireSpecialChar" 
                             [(ngModel)]="settings.security.requireSpecialChar">
                      <label class="form-check-label" for="requireSpecialChar">
                        Require Special Characters
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="requireNumbers" 
                             [(ngModel)]="settings.security.requireNumbers">
                      <label class="form-check-label" for="requireNumbers">
                        Require Numbers
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="twoFactorAuth" 
                             [(ngModel)]="settings.security.twoFactorAuth">
                      <label class="form-check-label" for="twoFactorAuth">
                        <i class="fas fa-mobile-alt me-2"></i>Two-Factor Authentication
                      </label>
                    </div>
                    <small class="text-muted">Require 2FA for all users</small>
                  </div>
                </div>
              </div>
            </div>

            <!-- Notifications Settings Tab -->
            <div class="tab-pane fade" [class.show]="activeTab === 'notifications'" [class.active]="activeTab === 'notifications'">
              <div class="row">
                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-envelope me-2 text-secondary"></i>Notification Channels
                  </h5>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="emailNotifications" 
                             [(ngModel)]="settings.notifications.emailNotifications">
                      <label class="form-check-label" for="emailNotifications">
                        <i class="fas fa-envelope me-2"></i>Email Notifications
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="smsNotifications" 
                             [(ngModel)]="settings.notifications.smsNotifications">
                      <label class="form-check-label" for="smsNotifications">
                        <i class="fas fa-sms me-2"></i>SMS Notifications
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="pushNotifications" 
                             [(ngModel)]="settings.notifications.pushNotifications">
                      <label class="form-check-label" for="pushNotifications">
                        <i class="fas fa-bell me-2"></i>Push Notifications
                      </label>
                    </div>
                  </div>
                </div>

                <div class="col-md-6">
                  <h5 class="mb-3">
                    <i class="fas fa-filter me-2 text-secondary"></i>Notification Triggers
                  </h5>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="notifyOnNewRequest" 
                             [(ngModel)]="settings.notifications.notifyOnNewRequest">
                      <label class="form-check-label" for="notifyOnNewRequest">
                        Notify on New Request
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="notifyOnStatusChange" 
                             [(ngModel)]="settings.notifications.notifyOnStatusChange">
                      <label class="form-check-label" for="notifyOnStatusChange">
                        Notify on Status Change
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="notifyOnAssignment" 
                             [(ngModel)]="settings.notifications.notifyOnAssignment">
                      <label class="form-check-label" for="notifyOnAssignment">
                        Notify on Assignment
                      </label>
                    </div>
                  </div>

                  <div class="mb-3">
                    <div class="form-check form-switch">
                      <input class="form-check-input" type="checkbox" id="dailyDigest" 
                             [(ngModel)]="settings.notifications.dailyDigest">
                      <label class="form-check-label" for="dailyDigest">
                        <i class="fas fa-calendar-day me-2"></i>Daily Digest Email
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Card Footer -->
        <div class="card-footer bg-light">
          <div class="d-flex justify-content-between align-items-center">
            <small class="text-muted">
              <i class="fas fa-info-circle me-1"></i>
              Changes are saved when you click "Save All Settings"
            </small>
            <button class="btn btn-primary" (click)="saveAllSettings()" [disabled]="saving">
              <i class="fas fa-save me-2"></i>
              {{ saving ? 'Saving...' : 'Save All Settings' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .nav-tabs .nav-link {
      color: #6c757d;
      border: none;
      padding: 0.75rem 1.25rem;
    }
    .nav-tabs .nav-link:hover {
      color: #0d6efd;
      border-color: transparent;
    }
    .nav-tabs .nav-link.active {
      color: #0d6efd;
      border-bottom: 2px solid #0d6efd;
      font-weight: 500;
    }
    .form-check-input:checked {
      background-color: #0d6efd;
      border-color: #0d6efd;
    }
    .form-switch .form-check-input {
      width: 3em;
      height: 1.5em;
    }
    .card {
      border: none;
      border-radius: 0.5rem;
    }
    .card-header {
      border-bottom: 1px solid #e9ecef;
    }
  `]
})
export class AdminSettingsComponent implements OnInit {
  activeTab: 'general' | 'security' | 'notifications' = 'general';
  saving = false;
  saveMessage = '';
  saveSuccess = false;

  settings: SystemSettings = {
    general: {
      systemName: 'Maintenance System',
      companyName: 'Company Name',
      timezone: 'UTC',
      dateFormat: 'MM/DD/YYYY',
      language: 'en',
      maintenanceMode: false
    },
    security: {
      sessionTimeout: 30,
      maxLoginAttempts: 5,
      passwordMinLength: 8,
      requireSpecialChar: true,
      requireNumbers: true,
      twoFactorAuth: false
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      notifyOnNewRequest: true,
      notifyOnStatusChange: true,
      notifyOnAssignment: true,
      dailyDigest: false
    }
  };

  constructor() {}

  ngOnInit(): void {
    this.loadSettings();
  }

  loadSettings(): void {
    // Load settings from localStorage or API
    const savedSettings = localStorage.getItem('systemSettings');
    if (savedSettings) {
      try {
        this.settings = { ...this.settings, ...JSON.parse(savedSettings) };
      } catch (e) {
        console.error('Error loading settings:', e);
      }
    }
  }

  saveAllSettings(): void {
    this.saving = true;
    this.saveMessage = '';

    // Simulate API call
    setTimeout(() => {
      try {
        localStorage.setItem('systemSettings', JSON.stringify(this.settings));
        this.saveSuccess = true;
        this.saveMessage = 'Settings saved successfully!';
      } catch (e) {
        this.saveSuccess = false;
        this.saveMessage = 'Error saving settings. Please try again.';
      }
      this.saving = false;

      // Auto-hide message after 3 seconds
      setTimeout(() => {
        this.saveMessage = '';
      }, 3000);
    }, 1000);
  }
}
