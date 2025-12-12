import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, NotificationService } from '../../core/services';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary p-4">
      <div class="card shadow-lg border-0" style="max-width: 420px; width: 100%; border-radius: 16px;">
        <div class="card-body p-4">
          <!-- Header -->
          <div class="text-center mb-4">
            <i class="fas fa-user-plus text-primary mb-3" style="font-size: 3rem;"></i>
            <h4 class="card-title fw-bold text-dark mb-1">Create Account</h4>
            <p class="text-muted small">Join the maintenance system</p>
          </div>

          <!-- Form -->
          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()">
            <!-- Full Name -->
            <div class="mb-3">
              <label class="form-label small fw-semibold">Full Name</label>
              <div class="input-group">
                <span class="input-group-text bg-light border-end-0">
                  <i class="fas fa-id-badge text-muted"></i>
                </span>
                <input 
                  type="text" 
                  class="form-control border-start-0 ps-0"
                  [class.is-invalid]="registerForm.get('fullName')?.invalid && registerForm.get('fullName')?.touched"
                  formControlName="fullName" 
                  placeholder="Enter your full name">
              </div>
              @if (registerForm.get('fullName')?.hasError('required') && registerForm.get('fullName')?.touched) {
                <div class="invalid-feedback d-block">Full name is required</div>
              }
            </div>

            <!-- Email -->
            <div class="mb-3">
              <label class="form-label small fw-semibold">Email</label>
              <div class="input-group">
                <span class="input-group-text bg-light border-end-0">
                  <i class="fas fa-envelope text-muted"></i>
                </span>
                <input 
                  type="email" 
                  class="form-control border-start-0 ps-0"
                  [class.is-invalid]="registerForm.get('email')?.invalid && registerForm.get('email')?.touched"
                  formControlName="email" 
                  placeholder="Enter your email">
              </div>
              @if (registerForm.get('email')?.hasError('required') && registerForm.get('email')?.touched) {
                <div class="invalid-feedback d-block">Email is required</div>
              }
              @if (registerForm.get('email')?.hasError('email') && registerForm.get('email')?.touched) {
                <div class="invalid-feedback d-block">Please enter a valid email</div>
              }
            </div>

            <!-- Username -->
            <div class="mb-3">
              <label class="form-label small fw-semibold">Username</label>
              <div class="input-group">
                <span class="input-group-text bg-light border-end-0">
                  <i class="fas fa-user text-muted"></i>
                </span>
                <input 
                  type="text" 
                  class="form-control border-start-0 ps-0"
                  [class.is-invalid]="registerForm.get('username')?.invalid && registerForm.get('username')?.touched"
                  formControlName="username" 
                  placeholder="Choose a username">
              </div>
              @if (registerForm.get('username')?.hasError('required') && registerForm.get('username')?.touched) {
                <div class="invalid-feedback d-block">Username is required</div>
              }
              @if (registerForm.get('username')?.hasError('minlength')) {
                <div class="invalid-feedback d-block">Username must be at least 3 characters</div>
              }
            </div>

            <!-- Password -->
            <div class="mb-4">
              <label class="form-label small fw-semibold">Password</label>
              <div class="input-group">
                <span class="input-group-text bg-light border-end-0">
                  <i class="fas fa-lock text-muted"></i>
                </span>
                <input 
                  [type]="hidePassword() ? 'password' : 'text'" 
                  class="form-control border-start-0 border-end-0 ps-0"
                  [class.is-invalid]="registerForm.get('password')?.invalid && registerForm.get('password')?.touched"
                  formControlName="password" 
                  placeholder="Create a password">
                <button 
                  class="btn btn-outline-secondary border-start-0 bg-light" 
                  type="button" 
                  (click)="hidePassword.set(!hidePassword())">
                  <i class="fas" [class.fa-eye-slash]="hidePassword()" [class.fa-eye]="!hidePassword()"></i>
                </button>
              </div>
              @if (registerForm.get('password')?.hasError('required') && registerForm.get('password')?.touched) {
                <div class="invalid-feedback d-block">Password is required</div>
              }
              @if (registerForm.get('password')?.hasError('minlength')) {
                <div class="invalid-feedback d-block">Password must be at least 6 characters</div>
              }
            </div>

            <!-- Submit Button -->
            <button 
              type="submit" 
              class="btn btn-primary w-100 py-2 fw-semibold"
              [disabled]="isLoading()">
              @if (isLoading()) {
                <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              }
              Register
            </button>
          </form>

          <!-- Footer Link -->
          <div class="text-center mt-4">
            <span class="text-muted">Already have an account?</span>
            <a routerLink="/login" class="text-primary text-decoration-none fw-semibold ms-1">Sign In</a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
    }

    .bg-gradient-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .input-group-text {
      border-color: #dee2e6;
    }

    .form-control:focus {
      box-shadow: none;
      border-color: #667eea;
    }

    .form-control:focus + .btn {
      border-color: #667eea;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
    }

    .btn-primary:hover:not(:disabled) {
      background: linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%);
      transform: translateY(-1px);
    }

    .btn-primary:disabled {
      opacity: 0.7;
    }

    .card {
      backdrop-filter: blur(10px);
    }
  `],
})
export class RegisterComponent {
  registerForm: FormGroup;
  isLoading = signal(false);
  hidePassword = signal(true);

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private NotificationService: NotificationService,
    private router: Router
  ) {
    this.registerForm = this.fb.group({
      fullName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.authService.register(this.registerForm.value).subscribe({
      next: () => {
        this.NotificationService.success('Registration successful!');
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.isLoading.set(false);
        console.error('Registration error:', error);
      },
      complete: () => {
        this.isLoading.set(false);
      },
    });
  }
}
