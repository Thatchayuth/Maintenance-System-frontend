import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService, NotificationService } from '../../core/services';

@Component({
  selector: 'app-reset-password',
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
          @if (isValidating()) {
            <!-- Validating State -->
            <div class="text-center py-5">
              <div class="spinner-border text-primary mb-4" style="width: 3rem; height: 3rem;" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
              <p class="text-muted">กำลังตรวจสอบ Token...</p>
            </div>
          } @else if (tokenInvalid()) {
            <!-- Token Invalid State -->
            <div class="text-center py-4">
              <i class="fas fa-exclamation-circle text-danger mb-3" style="font-size: 4rem;"></i>
              <h5 class="fw-semibold text-dark mb-2">Token ไม่ถูกต้อง</h5>
              <p class="text-muted mb-4">
                ลิงก์รีเซ็ตรหัสผ่านไม่ถูกต้องหรือหมดอายุแล้ว
              </p>
              <a routerLink="/forgot-password" class="btn btn-primary">
                <i class="fas fa-redo me-2"></i>
                ขอลิงก์ใหม่
              </a>
            </div>
          } @else if (resetSuccess()) {
            <!-- Success State -->
            <div class="text-center py-4">
              <i class="fas fa-check-circle text-success mb-3" style="font-size: 4rem;"></i>
              <h5 class="fw-semibold text-dark mb-2">รีเซ็ตรหัสผ่านสำเร็จ!</h5>
              <p class="text-muted mb-4">
                คุณสามารถเข้าสู่ระบบด้วยรหัสผ่านใหม่ได้แล้ว
              </p>
              <a routerLink="/login" class="btn btn-primary">
                <i class="fas fa-sign-in-alt me-2"></i>
                ไปหน้าเข้าสู่ระบบ
              </a>
            </div>
          } @else {
            <!-- Reset Form -->
            <div class="text-center mb-4">
              <i class="fas fa-unlock-alt text-primary mb-3" style="font-size: 3rem;"></i>
              <h4 class="card-title fw-bold text-dark mb-1">รีเซ็ตรหัสผ่าน</h4>
              <p class="text-muted small">กรอกรหัสผ่านใหม่ของคุณ</p>
              @if (userEmail()) {
                <p class="text-primary small mt-1">{{ userEmail() }}</p>
              }
            </div>

            <form [formGroup]="resetForm" (ngSubmit)="onSubmit()">
              <!-- New Password -->
              <div class="mb-3">
                <label class="form-label small fw-semibold">รหัสผ่านใหม่</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="fas fa-lock text-muted"></i>
                  </span>
                  <input 
                    [type]="hidePassword() ? 'password' : 'text'" 
                    class="form-control border-start-0 border-end-0 ps-0"
                    [class.is-invalid]="resetForm.get('newPassword')?.invalid && resetForm.get('newPassword')?.touched"
                    formControlName="newPassword" 
                    placeholder="กรอกรหัสผ่านใหม่">
                  <button 
                    class="btn btn-outline-secondary border-start-0 bg-light" 
                    type="button" 
                    (click)="hidePassword.set(!hidePassword())">
                    <i class="fas" [class.fa-eye-slash]="hidePassword()" [class.fa-eye]="!hidePassword()"></i>
                  </button>
                </div>
                @if (resetForm.get('newPassword')?.hasError('required') && resetForm.get('newPassword')?.touched) {
                  <div class="invalid-feedback d-block">กรุณากรอกรหัสผ่าน</div>
                }
                @if (resetForm.get('newPassword')?.hasError('minlength') && resetForm.get('newPassword')?.touched) {
                  <div class="invalid-feedback d-block">รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร</div>
                }
              </div>

              <!-- Confirm Password -->
              <div class="mb-4">
                <label class="form-label small fw-semibold">ยืนยันรหัสผ่านใหม่</label>
                <div class="input-group">
                  <span class="input-group-text bg-light border-end-0">
                    <i class="fas fa-lock text-muted"></i>
                  </span>
                  <input 
                    [type]="hideConfirm() ? 'password' : 'text'" 
                    class="form-control border-start-0 border-end-0 ps-0"
                    [class.is-invalid]="(resetForm.get('confirmPassword')?.invalid && resetForm.get('confirmPassword')?.touched) || passwordMismatch()"
                    formControlName="confirmPassword" 
                    placeholder="ยืนยันรหัสผ่านใหม่">
                  <button 
                    class="btn btn-outline-secondary border-start-0 bg-light" 
                    type="button" 
                    (click)="hideConfirm.set(!hideConfirm())">
                    <i class="fas" [class.fa-eye-slash]="hideConfirm()" [class.fa-eye]="!hideConfirm()"></i>
                  </button>
                </div>
                @if (resetForm.get('confirmPassword')?.hasError('required') && resetForm.get('confirmPassword')?.touched) {
                  <div class="invalid-feedback d-block">กรุณายืนยันรหัสผ่าน</div>
                }
                @if (passwordMismatch()) {
                  <div class="invalid-feedback d-block">รหัสผ่านไม่ตรงกัน</div>
                }
              </div>

              <!-- Submit Button -->
              <button 
                type="submit" 
                class="btn btn-primary w-100 py-2 fw-semibold"
                [disabled]="isLoading() || resetForm.invalid || passwordMismatch()">
                @if (isLoading()) {
                  <span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                } @else {
                  <i class="fas fa-save me-2"></i>
                }
                บันทึกรหัสผ่านใหม่
              </button>
            </form>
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
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notification = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isLoading = signal(false);
  isValidating = signal(true);
  tokenInvalid = signal(false);
  resetSuccess = signal(false);
  hidePassword = signal(true);
  hideConfirm = signal(true);
  userEmail = signal<string | null>(null);
  token = '';

  resetForm = this.fb.group({
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.token = params['token'] || '';
      if (!this.token) {
        this.tokenInvalid.set(true);
        this.isValidating.set(false);
        return;
      }
      this.validateToken();
    });
  }

  validateToken(): void {
    this.authService.validateResetToken(this.token).subscribe({
      next: (response) => {
        this.isValidating.set(false);
        if (response.valid) {
          this.userEmail.set(response.email || null);
        } else {
          this.tokenInvalid.set(true);
        }
      },
      error: () => {
        this.isValidating.set(false);
        this.tokenInvalid.set(true);
      },
    });
  }

  passwordMismatch(): boolean {
    const newPassword = this.resetForm.get('newPassword')?.value;
    const confirmPassword = this.resetForm.get('confirmPassword')?.value;
    return confirmPassword !== '' && newPassword !== confirmPassword;
  }

  onSubmit(): void {
    if (this.resetForm.invalid || this.passwordMismatch()) return;

    this.isLoading.set(true);
    const newPassword = this.resetForm.value.newPassword!;

    this.authService.resetPassword(this.token, newPassword).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.resetSuccess.set(true);
        this.notification.success('รีเซ็ตรหัสผ่านสำเร็จ');
      },
      error: (err) => {
        this.isLoading.set(false);
        this.notification.error(err.error?.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
      },
    });
  }
}
