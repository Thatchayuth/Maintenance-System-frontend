import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { AuthService, NotificationService, UserService, PushNotificationService } from '../../core/services';
import { User } from '../../models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
  ],
  template: `
    <div class="container-fluid py-4">
      <div class="row justify-content-center">
        <div class="col-lg-8 col-xl-7">
          <h1 class="h3 fw-bold text-dark mb-2">โปรไฟล์ของฉัน</h1>
          <p class="text-muted mb-4">จัดการข้อมูลส่วนตัวและรหัสผ่านของคุณ</p>

          @if (isLoading()) {
            <div class="d-flex justify-content-center align-items-center" style="height: 300px;">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
          } @else {
            <!-- Tabs Navigation -->
            <ul class="nav nav-tabs" role="tablist">
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'profile'" 
                        (click)="activeTab.set('profile')" type="button">
                  <i class="fas fa-user me-2"></i>ข้อมูลส่วนตัว
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'password'" 
                        (click)="activeTab.set('password')" type="button">
                  <i class="fas fa-lock me-2"></i>เปลี่ยนรหัสผ่าน
                </button>
              </li>
              <li class="nav-item" role="presentation">
                <button class="nav-link" [class.active]="activeTab() === 'notifications'" 
                        (click)="activeTab.set('notifications')" type="button">
                  <i class="fas fa-bell me-2"></i>การแจ้งเตือน
                </button>
              </li>
            </ul>

            <!-- Tab Content -->
            <div class="tab-content mt-3">
              <!-- Profile Info Tab -->
              @if (activeTab() === 'profile') {
              <div class="tab-pane fade show active" role="tabpanel">
                <div class="card shadow-sm">
                  <div class="card-header bg-white py-3">
                    <div class="d-flex align-items-center">
                      <div class="rounded-circle bg-primary d-flex align-items-center justify-content-center me-3" 
                           style="width: 48px; height: 48px;">
                        <i class="fas fa-user text-white"></i>
                      </div>
                      <div>
                        <h5 class="card-title mb-0 fw-semibold">{{ user()?.fullName }}</h5>
                        <small class="text-muted">{{ user()?.role }}</small>
                      </div>
                    </div>
                  </div>
                  <div class="card-body">
                    <form [formGroup]="profileForm">
                      <div class="mb-3">
                        <label class="form-label">ชื่อผู้ใช้ (Username)</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-user"></i></span>
                          <input type="text" class="form-control" [value]="user()?.username" disabled>
                        </div>
                        <div class="form-text">ไม่สามารถเปลี่ยนชื่อผู้ใช้ได้</div>
                      </div>

                      <div class="mb-3">
                        <label class="form-label">ชื่อ-นามสกุล</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-id-badge"></i></span>
                          <input type="text" class="form-control" formControlName="fullName"
                                 [class.is-invalid]="profileForm.get('fullName')?.invalid && profileForm.get('fullName')?.touched">
                        </div>
                        @if (profileForm.get('fullName')?.hasError('required') && profileForm.get('fullName')?.touched) {
                          <div class="invalid-feedback d-block">กรุณากรอกชื่อ-นามสกุล</div>
                        }
                      </div>

                      <div class="mb-3">
                        <label class="form-label">อีเมล</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-envelope"></i></span>
                          <input type="email" class="form-control" formControlName="email"
                                 [class.is-invalid]="profileForm.get('email')?.invalid && profileForm.get('email')?.touched">
                        </div>
                        @if (profileForm.get('email')?.hasError('required') && profileForm.get('email')?.touched) {
                          <div class="invalid-feedback d-block">กรุณากรอกอีเมล</div>
                        }
                        @if (profileForm.get('email')?.hasError('email') && profileForm.get('email')?.touched) {
                          <div class="invalid-feedback d-block">รูปแบบอีเมลไม่ถูกต้อง</div>
                        }
                      </div>

                      <div class="bg-light p-3 rounded mb-3">
                        <div class="d-flex align-items-center text-muted small">
                          <i class="fas fa-info-circle me-2"></i>
                          <span>สมาชิกตั้งแต่: {{ user()?.createdAt | date:'longDate' }}</span>
                        </div>
                      </div>
                    </form>
                  </div>
                  <div class="card-footer bg-white text-end py-3">
                    <button class="btn btn-primary" (click)="saveProfile()" 
                            [disabled]="isSaving() || profileForm.invalid">
                      @if (isSaving()) {
                        <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                      } @else {
                        <i class="fas fa-save me-2"></i>
                      }
                      บันทึกข้อมูล
                    </button>
                  </div>
                </div>
              </div>
              }

              <!-- Change Password Tab -->
              @if (activeTab() === 'password') {
              <div class="tab-pane fade show active" role="tabpanel">
                <div class="card shadow-sm">
                  <div class="card-header bg-white py-3">
                    <h5 class="card-title mb-1 fw-semibold">เปลี่ยนรหัสผ่าน</h5>
                    <small class="text-muted">แนะนำให้เปลี่ยนรหัสผ่านเป็นประจำเพื่อความปลอดภัย</small>
                  </div>
                  <div class="card-body">
                    <form [formGroup]="passwordForm">
                      <div class="mb-3">
                        <label class="form-label">รหัสผ่านปัจจุบัน</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-lock"></i></span>
                          <input [type]="hideCurrentPassword() ? 'password' : 'text'" 
                                 class="form-control" formControlName="currentPassword"
                                 [class.is-invalid]="passwordForm.get('currentPassword')?.invalid && passwordForm.get('currentPassword')?.touched">
                          <button class="btn btn-outline-secondary" type="button" 
                                  (click)="hideCurrentPassword.set(!hideCurrentPassword())">
                            <i class="fas" [class.fa-eye]="hideCurrentPassword()" [class.fa-eye-slash]="!hideCurrentPassword()"></i>
                          </button>
                        </div>
                        @if (passwordForm.get('currentPassword')?.hasError('required') && passwordForm.get('currentPassword')?.touched) {
                          <div class="invalid-feedback d-block">กรุณากรอกรหัสผ่านปัจจุบัน</div>
                        }
                      </div>

                      <hr class="my-4">

                      <div class="mb-3">
                        <label class="form-label">รหัสผ่านใหม่</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-lock"></i></span>
                          <input [type]="hideNewPassword() ? 'password' : 'text'" 
                                 class="form-control" formControlName="newPassword"
                                 [class.is-invalid]="passwordForm.get('newPassword')?.invalid && passwordForm.get('newPassword')?.touched">
                          <button class="btn btn-outline-secondary" type="button" 
                                  (click)="hideNewPassword.set(!hideNewPassword())">
                            <i class="fas" [class.fa-eye]="hideNewPassword()" [class.fa-eye-slash]="!hideNewPassword()"></i>
                          </button>
                        </div>
                        @if (passwordForm.get('newPassword')?.hasError('required') && passwordForm.get('newPassword')?.touched) {
                          <div class="invalid-feedback d-block">กรุณากรอกรหัสผ่านใหม่</div>
                        }
                        @if (passwordForm.get('newPassword')?.hasError('minlength') && passwordForm.get('newPassword')?.touched) {
                          <div class="invalid-feedback d-block">รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร</div>
                        }
                      </div>

                      <div class="mb-3">
                        <label class="form-label">ยืนยันรหัสผ่านใหม่</label>
                        <div class="input-group">
                          <span class="input-group-text"><i class="fas fa-lock"></i></span>
                          <input [type]="hideConfirmPassword() ? 'password' : 'text'" 
                                 class="form-control" formControlName="confirmPassword"
                                 [class.is-invalid]="passwordForm.get('confirmPassword')?.invalid && passwordForm.get('confirmPassword')?.touched">
                          <button class="btn btn-outline-secondary" type="button" 
                                  (click)="hideConfirmPassword.set(!hideConfirmPassword())">
                            <i class="fas" [class.fa-eye]="hideConfirmPassword()" [class.fa-eye-slash]="!hideConfirmPassword()"></i>
                          </button>
                        </div>
                        @if (passwordForm.get('confirmPassword')?.hasError('required') && passwordForm.get('confirmPassword')?.touched) {
                          <div class="invalid-feedback d-block">กรุณายืนยันรหัสผ่านใหม่</div>
                        }
                        @if (passwordMismatch()) {
                          <div class="invalid-feedback d-block">รหัสผ่านไม่ตรงกัน</div>
                        }
                      </div>

                      <div class="alert alert-warning d-flex">
                        <i class="fas fa-exclamation-triangle me-3 mt-1"></i>
                        <div>
                          <p class="fw-semibold mb-1">ข้อแนะนำสำหรับรหัสผ่านที่ปลอดภัย:</p>
                          <ul class="mb-0 ps-3 small">
                            <li>มีความยาวอย่างน้อย 6 ตัวอักษร</li>
                            <li>ใช้ตัวอักษรพิมพ์เล็ก พิมพ์ใหญ่ และตัวเลขผสมกัน</li>
                            <li>ไม่ควรใช้ข้อมูลส่วนตัว เช่น ชื่อ วันเกิด</li>
                          </ul>
                        </div>
                      </div>
                    </form>
                  </div>
                  <div class="card-footer bg-white text-end py-3">
                    <button class="btn btn-primary" (click)="changePassword()" 
                            [disabled]="isChangingPassword() || passwordForm.invalid || passwordMismatch()">
                      @if (isChangingPassword()) {
                        <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                      } @else {
                        <i class="fas fa-key me-2"></i>
                      }
                      เปลี่ยนรหัสผ่าน
                    </button>
                  </div>
                </div>
              </div>
              }

              <!-- Notifications Tab -->
              @if (activeTab() === 'notifications') {
              <div class="tab-pane fade show active" role="tabpanel">
                <div class="card shadow-sm">
                  <div class="card-header bg-white py-3">
                    <h5 class="card-title mb-1 fw-semibold">การแจ้งเตือน Desktop</h5>
                    <small class="text-muted">รับการแจ้งเตือนบนเครื่องคอมพิวเตอร์ของคุณ</small>
                  </div>
                  <div class="card-body">
                    <!-- Push Notification Status -->
                    <div class="d-flex align-items-center justify-content-between p-3 bg-light rounded mb-4">
                      <div class="d-flex align-items-center">
                        <div class="rounded-circle d-flex align-items-center justify-content-center me-3"
                             [class.bg-success-subtle]="isPushEnabled()" 
                             [class.bg-secondary-subtle]="!isPushEnabled()"
                             style="width: 48px; height: 48px;">
                          <i class="fas" 
                             [class.fa-bell]="isPushEnabled()" 
                             [class.fa-bell-slash]="!isPushEnabled()"
                             [class.text-success]="isPushEnabled()" 
                             [class.text-secondary]="!isPushEnabled()"></i>
                        </div>
                        <div>
                          <p class="fw-semibold mb-0">{{ isPushEnabled() ? 'เปิดใช้งานการแจ้งเตือนแล้ว' : 'ปิดใช้งานการแจ้งเตือน' }}</p>
                          <small class="text-muted">
                            {{ isPushEnabled() ? 'คุณจะได้รับการแจ้งเตือนเมื่อมีคำขอซ่อมใหม่หรือมีการอัพเดต' : 'เปิดใช้งานเพื่อรับการแจ้งเตือน' }}
                          </small>
                        </div>
                      </div>
                      <button class="btn" 
                              [class.btn-danger]="isPushEnabled()" 
                              [class.btn-primary]="!isPushEnabled()"
                              (click)="togglePushNotifications()"
                              [disabled]="isTogglingPush()">
                        @if (isTogglingPush()) {
                          <span class="spinner-border spinner-border-sm" role="status"></span>
                        } @else {
                          {{ isPushEnabled() ? 'ปิดใช้งาน' : 'เปิดใช้งาน' }}
                        }
                      </button>
                    </div>

                    <!-- Test Notification -->
                    @if (isPushEnabled()) {
                      <div class="d-flex align-items-center justify-content-between p-3 border rounded mb-4">
                        <div>
                          <p class="fw-semibold mb-0">ทดสอบการแจ้งเตือน</p>
                          <small class="text-muted">ส่งการแจ้งเตือนทดสอบไปยังอุปกรณ์ของคุณ</small>
                        </div>
                        <button class="btn btn-outline-primary" (click)="sendTestNotification()" 
                                [disabled]="isSendingTest()">
                          @if (isSendingTest()) {
                            <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                          } @else {
                            <i class="fas fa-paper-plane me-2"></i>
                          }
                          ส่งทดสอบ
                        </button>
                      </div>

                      <!-- Registered Devices -->
                      <div class="mb-4">
                        <h6 class="fw-semibold mb-3">อุปกรณ์ที่ลงทะเบียน</h6>
                        @if (subscriptions().length > 0) {
                          <ul class="list-group">
                            @for (sub of subscriptions(); track sub.id) {
                              <li class="list-group-item d-flex align-items-center">
                                <i class="fas fa-desktop text-muted me-3"></i>
                                <div>
                                  <div class="fw-medium">{{ sub.deviceName || 'Unknown Device' }}</div>
                                  <small class="text-muted">IP: {{ sub.ipAddress }} | ใช้งานล่าสุด: {{ sub.lastUsed | date:'short' }}</small>
                                </div>
                              </li>
                            }
                          </ul>
                        } @else {
                          <p class="text-muted small">ไม่มีอุปกรณ์ที่ลงทะเบียน</p>
                        }
                      </div>
                    }

                    <!-- Info Box -->
                    <div class="alert alert-info d-flex mb-0">
                      <i class="fas fa-info-circle me-3 mt-1"></i>
                      <div>
                        <p class="fw-semibold mb-1">เกี่ยวกับการแจ้งเตือน Desktop:</p>
                        <ul class="mb-0 ps-3 small">
                          <li>การแจ้งเตือนจะส่งไปยังเครื่องที่ลงทะเบียนไว้</li>
                          <li>ต้องอนุญาตการแจ้งเตือนในเบราว์เซอร์</li>
                          <li>IP Address ถูกบันทึกเพื่อระบุอุปกรณ์</li>
                          <li>สามารถปิดการแจ้งเตือนได้ตลอดเวลา</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .nav-tabs .nav-link {
      color: #6c757d;
      border: none;
      border-bottom: 2px solid transparent;
      padding: 0.75rem 1rem;
    }
    .nav-tabs .nav-link:hover {
      border-color: transparent;
      color: #0d6efd;
    }
    .nav-tabs .nav-link.active {
      color: #0d6efd;
      border-bottom-color: #0d6efd;
      background-color: transparent;
    }
    .card {
      border-radius: 0.5rem;
      border: 1px solid rgba(0,0,0,0.08);
    }
    .input-group-text {
      background-color: #f8f9fa;
      border-right: none;
    }
    .input-group .form-control {
      border-left: none;
    }
    .input-group .form-control:focus {
      border-color: #ced4da;
      box-shadow: none;
    }
    .input-group:focus-within {
      box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
      border-radius: 0.375rem;
    }
    .input-group:focus-within .input-group-text,
    .input-group:focus-within .form-control {
      border-color: #86b7fe;
    }
    .bg-success-subtle {
      background-color: rgba(25, 135, 84, 0.1) !important;
    }
    .bg-secondary-subtle {
      background-color: rgba(108, 117, 125, 0.1) !important;
    }
  `],
})
export class ProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private notification = inject(NotificationService);
  private pushService = inject(PushNotificationService);

  isLoading = signal(true);
  isSaving = signal(false);
  isChangingPassword = signal(false);
  isTogglingPush = signal(false);
  isSendingTest = signal(false);
  isPushEnabled = signal(false);
  hideCurrentPassword = signal(true);
  hideNewPassword = signal(true);
  hideConfirmPassword = signal(true);
  activeTab = signal<'profile' | 'password' | 'notifications'>('profile');

  user = signal<User | null>(null);
  subscriptions = signal<any[]>([]);

  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  ngOnInit(): void {
    this.initForms();
    this.loadProfile();
    this.loadPushStatus();
  }

  private loadPushStatus(): void {
    this.pushService.isSubscribed$.subscribe(isSubscribed => {
      this.isPushEnabled.set(isSubscribed);
      if (isSubscribed) {
        this.loadSubscriptions();
      }
    });
  }

  private loadSubscriptions(): void {
    this.pushService.getSubscriptions().subscribe({
      next: (subs) => this.subscriptions.set(subs),
      error: () => this.subscriptions.set([])
    });
  }

  togglePushNotifications(): void {
    this.isTogglingPush.set(true);
    
    if (this.isPushEnabled()) {
      this.pushService.unsubscribe().subscribe({
        next: () => {
          this.notification.success('ปิดการแจ้งเตือน Desktop แล้ว');
          this.isTogglingPush.set(false);
          this.subscriptions.set([]);
        },
        error: () => {
          this.notification.error('ไม่สามารถปิดการแจ้งเตือนได้');
          this.isTogglingPush.set(false);
        }
      });
    } else {
      this.pushService.subscribe().subscribe({
        next: (response) => {
          this.notification.success('เปิดใช้งานการแจ้งเตือน Desktop แล้ว');
          this.notification.info(`IP Address: ${response.ipAddress}`);
          this.isTogglingPush.set(false);
          this.loadSubscriptions();
        },
        error: (err) => {
          if (err.message === 'Notification permission denied') {
            this.notification.warning('กรุณาอนุญาตการแจ้งเตือนในเบราว์เซอร์');
          } else {
            this.notification.error('ไม่สามารถเปิดใช้งานการแจ้งเตือนได้');
          }
          this.isTogglingPush.set(false);
        }
      });
    }
  }

  sendTestNotification(): void {
    this.isSendingTest.set(true);
    this.pushService.sendTestNotification().subscribe({
      next: (result) => {
        if (result.success > 0) {
          this.notification.success('ส่งการแจ้งเตือนทดสอบแล้ว');
        } else {
          this.notification.warning('ไม่พบอุปกรณ์ที่สามารถส่งได้');
        }
        this.isSendingTest.set(false);
      },
      error: () => {
        this.notification.error('ไม่สามารถส่งการแจ้งเตือนทดสอบได้');
        this.isSendingTest.set(false);
      }
    });
  }

  initForms(): void {
    this.profileForm = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
    });

    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    });
  }

  loadProfile(): void {
    this.userService.getMyProfile().subscribe({
      next: (userData) => {
        this.user.set(userData);
        this.profileForm.patchValue({
          fullName: userData.fullName,
          email: userData.email,
        });
        this.isLoading.set(false);
      },
      error: () => {
        const storedUser = this.authService.currentUser();
        if (storedUser) {
          this.user.set(storedUser);
          this.profileForm.patchValue({
            fullName: storedUser.fullName,
            email: storedUser.email || '',
          });
        }
        this.isLoading.set(false);
      },
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) return;

    this.isSaving.set(true);
    const { fullName, email } = this.profileForm.value;

    this.userService.updateMyProfile({ fullName, email }).subscribe({
      next: (updatedUser) => {
        this.user.set(updatedUser);
        this.authService.updateStoredUser({ fullName, email });
        this.notification.success('บันทึกข้อมูลสำเร็จ');
        this.isSaving.set(false);
      },
      error: (err) => {
        this.notification.error(err.error?.message || 'ไม่สามารถบันทึกข้อมูลได้');
        this.isSaving.set(false);
      },
    });
  }

  passwordMismatch(): boolean {
    const newPassword = this.passwordForm.get('newPassword')?.value;
    const confirmPassword = this.passwordForm.get('confirmPassword')?.value;
    return confirmPassword !== '' && newPassword !== confirmPassword;
  }

  changePassword(): void {
    if (this.passwordForm.invalid || this.passwordMismatch()) return;

    this.isChangingPassword.set(true);
    const { currentPassword, newPassword } = this.passwordForm.value;

    this.userService.changeMyPassword({ currentPassword, newPassword }).subscribe({
      next: () => {
        this.notification.success('เปลี่ยนรหัสผ่านสำเร็จ');
        this.passwordForm.reset();
        this.isChangingPassword.set(false);
      },
      error: (err) => {
        this.notification.error(err.error?.message || 'ไม่สามารถเปลี่ยนรหัสผ่านได้');
        this.isChangingPassword.set(false);
      },
    });
  }
}
