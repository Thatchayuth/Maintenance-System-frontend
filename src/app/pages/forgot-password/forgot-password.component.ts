import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService, NotificationService } from '../../core/services';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
  ],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-gradient-primary p-4">
      <div class="card shadow-lg border-0" style="max-width: 420px; width: 100%; border-radius: 16px;">
        <div class="card-body p-4">
          <!-- Header -->
          <div class="text-center mb-4">
            <i class="fas fa-unlock-alt text-primary mb-3" style="font-size: 3rem;"></i>
            <h4 class="card-title fw-bold text-dark mb-1">ลืมรหัสผ่าน</h4>
            <p class="text-muted small">กรอกอีเมลเพื่อรับลิงก์รีเซ็ตรหัสผ่าน</p>
          </div>

          @if (!emailSent()) {
            <!-- Form -->
            <form [formGroup]="forgotForm" (ngSubmit)="onSubmit()">
              <!-- Email -->
              <div class="mb-4">
                <label class="form-label small fw-semibold">อีเมล</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="fas fa-envelope text-muted"></i>
                  </span>
                  <input 
                    type="email" 
                    class="form-control border-start-0 ps-0"
                    [class.is-invalid]="forgotForm.get('email')?.invalid && forgotForm.get('email')?.touched"
                    formControlName="email" 
                    placeholder="your&#64;email.com">
                </div>
                @if (forgotForm.get('email')?.hasError('required') && forgotForm.get('email')?.touched) {
                  <div class="invalid-feedback d-block">กรุณากรอกอีเมล</div>
                }
                @if (forgotForm.get('email')?.hasError('email') && forgotForm.get('email')?.touched) {
                  <div class="invalid-feedback d-block">รูปแบบอีเมลไม่ถูกต้อง</div>
                }
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                class="btn btn-primary w-100 py-2 fw-semibold"
                [disabled]="isLoading() || forgotForm.invalid">
                @if (isLoading()) {
                  <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                } @else {
                  <i class="fas fa-paper-plane me-2"></i>
                }
                ส่งลิงก์รีเซ็ตรหัสผ่าน
              </button>
            </form>
          } @else {
            <!-- Success State -->
            <div class="text-center py-4">
              <i class="fas fa-envelope-open-text text-success mb-3" style="font-size: 4rem;"></i>
              <h5 class="fw-semibold text-dark mb-2">ส่งอีเมลแล้ว!</h5>
              <p class="text-muted mb-4">
                หากอีเมลนี้มีอยู่ในระบบ คุณจะได้รับลิงก์สำหรับรีเซ็ตรหัสผ่าน
              </p>
              
              @if (resetToken()) {
                <div class="alert alert-warning text-start mb-4">
                  <p class="small fw-semibold mb-2">
                    <i class="fas fa-info-circle text-warning me-1"></i>
                    สำหรับการทดสอบ (Development Only):
                  </p>
                  <p class="small text-muted mb-2" style="word-break: break-all;">Token: {{ resetToken() }}</p>
                  <a 
                    class="btn btn-outline-primary btn-sm" 
                    [routerLink]="['/reset-password']" 
                    [queryParams]="{token: resetToken()}">
                    ไปหน้ารีเซ็ตรหัสผ่าน
                  </a>
                </div>
              }
              
              <button class="btn btn-outline-primary" (click)="resetForm()">
                <i class="fas fa-redo me-2"></i>
                ส่งอีกครั้ง
              </button>
            </div>
          }

          <!-- Back Link -->
          <div class="text-center mt-4">
            <a routerLink="/login" class="text-primary text-decoration-none">
              <i class="fas fa-arrow-left me-2"></i>
              กลับไปหน้าเข้าสู่ระบบ
            </a>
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

    .btn-outline-primary:hover {
      background-color: #667eea;
      border-color: #667eea;
    }

    .card {
      backdrop-filter: blur(10px);
    }
  `],
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);

  isLoading = signal(false);
  emailSent = signal(false);
  resetToken = signal<string | null>(null);

  forgotForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  onSubmit(): void {
    if (this.forgotForm.invalid) return;

    this.isLoading.set(true);
    const email = this.forgotForm.value.email!;

    this.authService.forgotPassword(email).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.emailSent.set(true);
        if (response.resetToken) {
          this.resetToken.set(response.resetToken);
        }
        this.notification.success('ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.notification.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
      },
    });
  }

  resetForm(): void {
    this.emailSent.set(false);
    this.resetToken.set(null);
    this.forgotForm.reset();
  }
}
