import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, NotificationService } from '../../core/services';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center py-4" 
         style="background: linear-gradient(135deg, #1976d2 0%, #0d47a1 100%);">
      <div class="card shadow-lg" style="max-width: 420px; width: 100%;">
        <div class="card-body p-4 p-md-5">
          <!-- Header -->
          <div class="text-center mb-4">
            <div class="mb-3">
              <i class="fas fa-cogs fa-3x text-primary"></i>
            </div>
            <h4 class="fw-bold text-dark mb-1">Machine Maintenance System</h4>
            <p class="text-muted small">Sign in to your account</p>
          </div>

          <!-- Form -->
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
            <!-- Username -->
            <div class="mb-3">
              <label class="form-label">Username</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="fas fa-user text-muted"></i>
                </span>
                <input type="text" 
                       class="form-control" 
                       formControlName="username"
                       placeholder="Enter your username"
                       [class.is-invalid]="loginForm.get('username')?.invalid && loginForm.get('username')?.touched">
              </div>
              @if (loginForm.get('username')?.hasError('required') && loginForm.get('username')?.touched) {
                <div class="invalid-feedback d-block">Username is required</div>
              }
            </div>

            <!-- Password -->
            <div class="mb-3">
              <label class="form-label">Password</label>
              <div class="input-group">
                <span class="input-group-text">
                  <i class="fas fa-lock text-muted"></i>
                </span>
                <input [type]="hidePassword() ? 'password' : 'text'" 
                       class="form-control" 
                       formControlName="password"
                       placeholder="Enter your password"
                       [class.is-invalid]="loginForm.get('password')?.invalid && loginForm.get('password')?.touched">
                <button class="btn btn-outline-secondary" type="button" (click)="hidePassword.set(!hidePassword())">
                  <i class="fas" [class.fa-eye]="hidePassword()" [class.fa-eye-slash]="!hidePassword()"></i>
                </button>
              </div>
              @if (loginForm.get('password')?.hasError('required') && loginForm.get('password')?.touched) {
                <div class="invalid-feedback d-block">Password is required</div>
              }
            </div>

            <!-- Forgot Password Link -->
            <div class="mb-3 text-end">
              <a routerLink="/forgot-password" class="text-decoration-none small">
                Forgot your password?
              </a>
            </div>

            <!-- Submit Button -->
            <button type="submit" 
                    class="btn btn-primary w-100 py-2" 
                    [disabled]="isLoading()">
              @if (isLoading()) {
                <span class="spinner-border spinner-border-sm me-2" role="status"></span>
              }
              <i class="fas fa-sign-in-alt me-2" *ngIf="!isLoading()"></i>
              Sign In
            </button>
          </form>

          <!-- Register Link -->
          <div class="text-center mt-4 pt-3 border-top">
            <span class="text-muted">Don't have an account?</span>
            <a routerLink="/register" class="text-decoration-none fw-medium ms-1">Register</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }
  `],
})
export class LoginComponent {
  loginForm: FormGroup;
  isLoading = signal(false);
  hidePassword = signal(true);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private NotificationService: NotificationService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.NotificationService.success('Login successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Login error:', error);
      },
      complete: () => {
        this.isLoading.set(false);
      },
    });
  }
}
