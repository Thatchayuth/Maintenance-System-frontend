import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MaintenanceRequestService, MachineService, UploadService, NotificationService, AuthService } from '../../../core/services';
import { Machine, Priority } from '../../../models';

@Component({
  selector: 'app-request-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
  ],
  template: `
    <div class="container py-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="d-flex align-items-center mb-4">
            <a routerLink="/requests" class="btn btn-outline-secondary me-3">
              <i class="fas fa-arrow-left"></i>
            </a>
            <h1 class="h3 mb-0">Create Maintenance Request</h1>
          </div>

          @if (isLoadingMachines()) {
            <div class="card shadow-sm">
              <div class="card-body d-flex justify-content-center align-items-center py-5">
                <div class="spinner-border text-primary me-3" role="status">
                  <span class="visually-hidden">Loading...</span>
                </div>
                <span>Loading machines...</span>
              </div>
            </div>
          } @else if (machines().length === 0) {
            <div class="card shadow-sm">
              <div class="card-body text-center py-5">
                <i class="fas fa-cogs fa-4x text-muted mb-4"></i>
                <h2 class="h5 text-secondary mb-2">ไม่มีเครื่องจักรในระบบ</h2>
                <p class="text-muted mb-4">กรุณาเพิ่มเครื่องจักรก่อนสร้างคำขอซ่อม</p>
                @if (authService.isAdmin()) {
                  <a routerLink="/admin/machines" class="btn btn-primary">
                    <i class="fas fa-plus me-2"></i>
                    เพิ่มเครื่องจักร
                  </a>
                } @else {
                  <p class="text-warning">กรุณาติดต่อ Admin เพื่อเพิ่มเครื่องจักร</p>
                }
              </div>
            </div>
          } @else {
            <div class="card shadow-sm">
              <div class="card-body p-4">
                <form [formGroup]="form" (ngSubmit)="onSubmit()">
                  <!-- Machine Selection -->
                  <div class="mb-3">
                    <label class="form-label">
                      <i class="fas fa-cogs me-2 text-muted"></i>Machine <span class="text-danger">*</span>
                    </label>
                    <select class="form-select" formControlName="machineId" [class.is-invalid]="form.get('machineId')?.invalid && form.get('machineId')?.touched">
                      <option [ngValue]="null" disabled>Select a machine</option>
                      @for (machine of machines(); track machine.id) {
                        <option [ngValue]="machine.id">{{ machine.code }} - {{ machine.name }}</option>
                      }
                    </select>
                    @if (form.get('machineId')?.hasError('required') && form.get('machineId')?.touched) {
                      <div class="invalid-feedback">Machine is required</div>
                    }
                  </div>

                  <!-- Title -->
                  <div class="mb-3">
                    <label class="form-label">
                      <i class="fas fa-heading me-2 text-muted"></i>Title <span class="text-danger">*</span>
                    </label>
                    <input type="text" class="form-control" formControlName="title" placeholder="Brief description of the issue"
                           [class.is-invalid]="form.get('title')?.invalid && form.get('title')?.touched">
                    @if (form.get('title')?.hasError('required') && form.get('title')?.touched) {
                      <div class="invalid-feedback">Title is required</div>
                    }
                  </div>

                  <!-- Description -->
                  <div class="mb-3">
                    <label class="form-label">
                      <i class="fas fa-align-left me-2 text-muted"></i>Description <span class="text-danger">*</span>
                    </label>
                    <textarea class="form-control" formControlName="description" rows="4" 
                              placeholder="Detailed description of the maintenance issue"
                              [class.is-invalid]="form.get('description')?.invalid && form.get('description')?.touched"></textarea>
                    @if (form.get('description')?.hasError('required') && form.get('description')?.touched) {
                      <div class="invalid-feedback">Description is required</div>
                    }
                  </div>

                  <!-- Priority -->
                  <div class="mb-3">
                    <label class="form-label">
                      <i class="fas fa-exclamation-triangle me-2 text-muted"></i>Priority
                    </label>
                    <select class="form-select" formControlName="priority">
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                      <option value="CRITICAL">Critical</option>
                    </select>
                  </div>

                  <!-- Image Upload -->
                  <div class="mb-4">
                    <label class="form-label">
                      <i class="fas fa-camera me-2 text-muted"></i>Attach Image (Optional)
                    </label>
                    <div class="d-flex align-items-center gap-3">
                      <input type="file" #fileInput class="d-none" accept="image/*" (change)="onFileSelected($event)">
                      <button type="button" class="btn btn-outline-secondary" (click)="fileInput.click()" [disabled]="isUploading()">
                        <i class="fas fa-paperclip me-2"></i>
                        Choose File
                      </button>
                      @if (isUploading()) {
                        <div class="spinner-border spinner-border-sm text-primary" role="status">
                          <span class="visually-hidden">Uploading...</span>
                        </div>
                      }
                      @if (uploadedImageUrl()) {
                        <span class="text-success">
                          <i class="fas fa-check-circle me-1"></i>
                          Image uploaded
                        </span>
                      }
                    </div>
                    @if (uploadedImageUrl()) {
                      <div class="mt-3 position-relative d-inline-block">
                        <img [src]="uploadedImageUrl()" alt="Preview" class="img-thumbnail" style="max-width: 300px;">
                        <button type="button" class="btn btn-danger btn-sm position-absolute top-0 end-0 m-1" (click)="removeImage()">
                          <i class="fas fa-times"></i>
                        </button>
                      </div>
                    }
                  </div>

                  <!-- Submit Buttons -->
                  <div class="d-flex gap-3 pt-3 border-top">
                    <button type="submit" class="btn btn-primary" [disabled]="isSubmitting() || form.invalid">
                      @if (isSubmitting()) {
                        <span class="spinner-border spinner-border-sm me-2" role="status"></span>
                      } @else {
                        <i class="fas fa-paper-plane me-2"></i>
                      }
                      Submit Request
                    </button>
                    <a routerLink="/requests" class="btn btn-outline-secondary">
                      <i class="fas fa-times me-2"></i>
                      Cancel
                    </a>
                  </div>
                </form>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class RequestCreateComponent implements OnInit {
  form: FormGroup;
  machines = signal<Machine[]>([]);
  isLoadingMachines = signal(true);
  isSubmitting = signal(false);
  isUploading = signal(false);
  uploadedImageUrl = signal<string | null>(null);

  constructor(
    private fb: FormBuilder,
    private requestService: MaintenanceRequestService,
    private machineService: MachineService,
    private uploadService: UploadService,
    private NotificationService: NotificationService,
    private router: Router,
    public authService: AuthService
  ) {
    this.form = this.fb.group({
      machineId: [null, [Validators.required]],
      title: ['', [Validators.required, Validators.maxLength(200)]],
      description: ['', [Validators.required]],
      priority: ['MEDIUM'],
      imageUrl: [''],
    });
  }

  ngOnInit(): void {
    this.loadMachines();
  }

  loadMachines(): void {
    this.isLoadingMachines.set(true);
    this.machineService.getAll().subscribe({
      next: (data) => {
        console.log('Loaded machines:', data);
        // Filter only active machines
        const activeMachines = data.filter(m => m.isActive);
        console.log('Active machines:', activeMachines);
        this.machines.set(activeMachines);
        this.isLoadingMachines.set(false);
      },
      error: (err) => {
        console.error('Failed to load machines:', err);
        this.isLoadingMachines.set(false);
        this.NotificationService.error('Failed to load machines');
      },
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.NotificationService.error('File size must be less than 5MB');
        return;
      }

      this.isUploading.set(true);
      this.uploadService.uploadImage(file).subscribe({
        next: (response) => {
          this.uploadedImageUrl.set(response.url);
          this.form.patchValue({ imageUrl: response.url });
          this.isUploading.set(false);
          this.NotificationService.success('Image uploaded successfully');
        },
        error: () => {
          this.isUploading.set(false);
        },
      });
    }
  }

  removeImage(): void {
    this.uploadedImageUrl.set(null);
    this.form.patchValue({ imageUrl: '' });
  }

  onSubmit(): void {
  
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // Filter out empty/null values
    const formData = this.form.value;
    const requestData = {
      machineId: formData.machineId,
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      ...(formData.imageUrl && { imageUrl: formData.imageUrl }),
    };

    console.log('Submitting request data:', requestData);

    this.isSubmitting.set(true);
    this.requestService.create(requestData).subscribe({
      next: () => {
        this.NotificationService.success('Request created successfully');
        this.router.navigate(['/requests']);
      },
      error: (error) => {
        console.error('Error creating request:', error);
        this.isSubmitting.set(false);
      },
      complete: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
