import { Component, OnInit, signal, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { MachineService } from '../../../core/services';
import { Machine, CreateMachineDto, UpdateMachineDto } from '../../../models';

@Component({
  selector: 'app-admin-machines',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbPaginationModule],
  template: `
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 mb-1">
            <i class="fas fa-cogs me-2 text-primary"></i>
            Machine Management
          </h1>
          <p class="text-muted mb-0">Manage all machines in the system</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary" (click)="loadMachines()">
            <i class="fas fa-sync me-1"></i>
            Refresh
          </button>
          <button class="btn btn-primary" (click)="openAddModal(addEditModal)">
            <i class="fas fa-plus me-1"></i>
            Add Machine
          </button>
        </div>
      </div>

      <!-- Search and Filter Card -->
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3 align-items-center">
            <div class="col-12 col-md-6 col-lg-4">
              <div class="input-group">
                <span class="input-group-text bg-light">
                  <i class="fas fa-search text-muted"></i>
                </span>
                <input 
                  type="text" 
                  class="form-control" 
                  placeholder="Search machines..."
                  [(ngModel)]="searchTerm"
                  (ngModelChange)="filterMachines()"
                />
                @if (searchTerm) {
                  <button class="btn btn-outline-secondary" type="button" (click)="clearSearch()">
                    <i class="fas fa-times"></i>
                  </button>
                }
              </div>
            </div>
            <div class="col-12 col-md-6 col-lg-3">
              <select class="form-select" [(ngModel)]="statusFilter" (ngModelChange)="filterMachines()">
                <option value="all">All Status</option>
                <option value="active">Active Only</option>
                <option value="inactive">Inactive Only</option>
              </select>
            </div>
            <div class="col-12 col-lg-5 text-lg-end">
              <span class="text-muted">
                Showing {{ filteredMachines().length }} of {{ machines().length }} machines
              </span>
            </div>
          </div>
        </div>
      </div>

      @if (isLoading()) {
        <div class="d-flex justify-content-center align-items-center" style="min-height: 300px;">
          <div class="spinner-border text-primary" role="status">
            <span class="visually-hidden">Loading...</span>
          </div>
        </div>
      } @else {
        <!-- Machines Table -->
        <div class="card shadow-sm">
          <div class="card-body p-0">
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="bg-light">
                  <tr>
                    <th class="border-0 ps-3">
                      <i class="fas fa-qrcode me-2 text-muted"></i>Code
                    </th>
                    <th class="border-0">
                      <i class="fas fa-cogs me-2 text-muted"></i>Name
                    </th>
                    <th class="border-0 d-none d-md-table-cell">
                      <i class="fas fa-map-marker-alt me-2 text-muted"></i>Location
                    </th>
                    <th class="border-0 d-none d-lg-table-cell">
                      <i class="fas fa-align-left me-2 text-muted"></i>Description
                    </th>
                    <th class="border-0 text-center">Status</th>
                    <th class="border-0 text-center pe-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (machine of paginatedMachines(); track machine.id) {
                    <tr>
                      <td class="ps-3">
                        <span class="badge bg-secondary bg-opacity-10 text-secondary fw-semibold">
                          {{ machine.code }}
                        </span>
                      </td>
                      <td>
                        <div class="d-flex align-items-center">
                          <div class="bg-primary bg-opacity-10 rounded-circle p-2 me-2">
                            <i class="fas fa-cogs text-primary"></i>
                          </div>
                          <span class="fw-medium">{{ machine.name }}</span>
                        </div>
                      </td>
                      <td class="d-none d-md-table-cell">
                        @if (machine.location) {
                          <i class="fas fa-map-marker-alt me-1 text-muted"></i>
                          {{ machine.location }}
                        } @else {
                          <span class="text-muted">-</span>
                        }
                      </td>
                      <td class="d-none d-lg-table-cell">
                        <span class="text-truncate d-inline-block" style="max-width: 200px;" 
                              [title]="machine.description || ''">
                          {{ machine.description || '-' }}
                        </span>
                      </td>
                      <td class="text-center">
                        @if (machine.isActive) {
                          <span class="badge bg-success-subtle text-success">
                            <i class="fas fa-check-circle me-1"></i>Active
                          </span>
                        } @else {
                          <span class="badge bg-danger-subtle text-danger">
                            <i class="fas fa-times-circle me-1"></i>Inactive
                          </span>
                        }
                      </td>
                      <td class="text-center pe-3">
                        <div class="btn-group btn-group-sm">
                          <button 
                            class="btn btn-outline-primary" 
                            (click)="openEditModal(addEditModal, machine)"
                            title="Edit"
                          >
                            <i class="fas fa-edit"></i>
                          </button>
                          <button 
                            class="btn btn-outline-danger" 
                            (click)="openDeleteModal(deleteModal, machine)"
                            title="Delete"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="6" class="text-center py-5">
                        <div class="text-muted">
                          <i class="fas fa-inbox fa-3x mb-3 d-block"></i>
                          <p class="mb-0">No machines found</p>
                          @if (searchTerm || statusFilter !== 'all') {
                            <button class="btn btn-link" (click)="clearFilters()">
                              Clear filters
                            </button>
                          }
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>

          <!-- Pagination -->
          @if (filteredMachines().length > pageSize) {
            <div class="card-footer bg-light d-flex justify-content-between align-items-center">
              <div class="text-muted small">
                Page {{ currentPage }} of {{ totalPages() }}
              </div>
              <ngb-pagination
                [collectionSize]="filteredMachines().length"
                [(page)]="currentPage"
                [pageSize]="pageSize"
                [maxSize]="5"
                [rotate]="true"
                [boundaryLinks]="true"
                size="sm"
              />
            </div>
          }
        </div>
      }
    </div>

    <!-- Add/Edit Modal Template -->
    <ng-template #addEditModal let-modal>
      <div class="modal-header bg-light">
        <h5 class="modal-title">
          <i class="fas {{ isEditMode ? 'fa-edit' : 'fa-plus' }} me-2 text-primary"></i>
          {{ isEditMode ? 'Edit Machine' : 'Add New Machine' }}
        </h5>
        <button type="button" class="btn-close" aria-label="Close" (click)="modal.dismiss()"></button>
      </div>
      <form [formGroup]="machineForm" (ngSubmit)="saveMachine(modal)">
        <div class="modal-body">
          <div class="mb-3">
            <label for="code" class="form-label">
              <i class="fas fa-qrcode me-1 text-muted"></i>Machine Code <span class="text-danger">*</span>
            </label>
            <input 
              type="text" 
              class="form-control" 
              id="code" 
              formControlName="code"
              placeholder="Enter machine code"
              [class.is-invalid]="machineForm.get('code')?.invalid && machineForm.get('code')?.touched"
            />
            @if (machineForm.get('code')?.invalid && machineForm.get('code')?.touched) {
              <div class="invalid-feedback">
                @if (machineForm.get('code')?.errors?.['required']) {
                  Machine code is required
                }
                @if (machineForm.get('code')?.errors?.['maxlength']) {
                  Maximum 50 characters allowed
                }
              </div>
            }
          </div>

          <div class="mb-3">
            <label for="name" class="form-label">
              <i class="fas fa-cogs me-1 text-muted"></i>Machine Name <span class="text-danger">*</span>
            </label>
            <input 
              type="text" 
              class="form-control" 
              id="name" 
              formControlName="name"
              placeholder="Enter machine name"
              [class.is-invalid]="machineForm.get('name')?.invalid && machineForm.get('name')?.touched"
            />
            @if (machineForm.get('name')?.invalid && machineForm.get('name')?.touched) {
              <div class="invalid-feedback">
                @if (machineForm.get('name')?.errors?.['required']) {
                  Machine name is required
                }
                @if (machineForm.get('name')?.errors?.['maxlength']) {
                  Maximum 100 characters allowed
                }
              </div>
            }
          </div>

          <div class="mb-3">
            <label for="location" class="form-label">
              <i class="fas fa-map-marker-alt me-1 text-muted"></i>Location
            </label>
            <input 
              type="text" 
              class="form-control" 
              id="location" 
              formControlName="location"
              placeholder="Enter location (optional)"
            />
          </div>

          <div class="mb-3">
            <label for="description" class="form-label">
              <i class="fas fa-align-left me-1 text-muted"></i>Description
            </label>
            <textarea 
              class="form-control" 
              id="description" 
              formControlName="description"
              rows="3"
              placeholder="Enter description (optional)"
            ></textarea>
          </div>

          @if (isEditMode) {
            <div class="form-check form-switch">
              <input 
                class="form-check-input" 
                type="checkbox" 
                id="isActive" 
                formControlName="isActive"
              />
              <label class="form-check-label" for="isActive">
                <i class="fas fa-power-off me-1 text-muted"></i>Active Status
              </label>
            </div>
          }
        </div>
        <div class="modal-footer bg-light">
          <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">
            <i class="fas fa-times me-1"></i>Cancel
          </button>
          <button 
            type="submit" 
            class="btn btn-primary" 
            [disabled]="machineForm.invalid || isSaving()"
          >
            @if (isSaving()) {
              <span class="spinner-border spinner-border-sm me-1"></span>
              Saving...
            } @else {
              <i class="fas fa-save me-1"></i>
              {{ isEditMode ? 'Update' : 'Create' }}
            }
          </button>
        </div>
      </form>
    </ng-template>

    <!-- Delete Confirmation Modal Template -->
    <ng-template #deleteModal let-modal>
      <div class="modal-header bg-danger text-white">
        <h5 class="modal-title">
          <i class="fas fa-exclamation-triangle me-2"></i>
          Confirm Delete
        </h5>
        <button type="button" class="btn-close btn-close-white" aria-label="Close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <div class="text-center mb-3">
          <i class="fas fa-trash-alt fa-3x text-danger mb-3"></i>
          <p class="mb-1">Are you sure you want to delete this machine?</p>
          <p class="fw-bold text-dark mb-0">
            {{ selectedMachine?.code }} - {{ selectedMachine?.name }}
          </p>
        </div>
        <div class="alert alert-warning mb-0">
          <i class="fas fa-info-circle me-2"></i>
          This action cannot be undone. All associated maintenance requests may be affected.
        </div>
      </div>
      <div class="modal-footer bg-light">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">
          <i class="fas fa-times me-1"></i>Cancel
        </button>
        <button 
          type="button" 
          class="btn btn-danger" 
          (click)="confirmDelete(modal)"
          [disabled]="isDeleting()"
        >
          @if (isDeleting()) {
            <span class="spinner-border spinner-border-sm me-1"></span>
            Deleting...
          } @else {
            <i class="fas fa-trash me-1"></i>
            Delete
          }
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .table > :not(caption) > * > * {
      padding: 0.875rem 0.75rem;
    }
    .bg-success-subtle {
      background-color: rgba(25, 135, 84, 0.1) !important;
    }
    .bg-danger-subtle {
      background-color: rgba(220, 53, 69, 0.1) !important;
    }
  `]
})
export class AdminMachinesComponent implements OnInit {
  // Signals
  machines = signal<Machine[]>([]);
  filteredMachines = signal<Machine[]>([]);
  isLoading = signal(false);
  isSaving = signal(false);
  isDeleting = signal(false);

  // Pagination
  currentPage = 1;
  pageSize = 10;

  // Filters
  searchTerm = '';
  statusFilter: 'all' | 'active' | 'inactive' = 'all';

  // Modal state
  isEditMode = false;
  selectedMachine: Machine | null = null;
  machineForm: FormGroup;

  constructor(
    private machineService: MachineService,
    private modalService: NgbModal,
    private fb: FormBuilder
  ) {
    this.machineForm = this.fb.group({
      code: ['', [Validators.required, Validators.maxLength(50)]],
      name: ['', [Validators.required, Validators.maxLength(100)]],
      location: ['', Validators.maxLength(200)],
      description: [''],
      isActive: [true]
    });
  }

  ngOnInit(): void {
    this.loadMachines();
  }

  loadMachines(): void {
    this.isLoading.set(true);
    this.machineService.getAll().subscribe({
      next: (data) => {
        this.machines.set(data);
        this.filterMachines();
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading machines:', error);
        this.isLoading.set(false);
      }
    });
  }

  filterMachines(): void {
    let filtered = [...this.machines()];

    // Apply search filter
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(m =>
        m.code.toLowerCase().includes(term) ||
        m.name.toLowerCase().includes(term) ||
        m.location?.toLowerCase().includes(term) ||
        m.description?.toLowerCase().includes(term)
      );
    }

    // Apply status filter
    if (this.statusFilter === 'active') {
      filtered = filtered.filter(m => m.isActive);
    } else if (this.statusFilter === 'inactive') {
      filtered = filtered.filter(m => !m.isActive);
    }

    this.filteredMachines.set(filtered);
    this.currentPage = 1;
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.filterMachines();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.statusFilter = 'all';
    this.filterMachines();
  }

  paginatedMachines(): Machine[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredMachines().slice(start, end);
  }

  totalPages(): number {
    return Math.ceil(this.filteredMachines().length / this.pageSize);
  }

  openAddModal(template: TemplateRef<any>): void {
    this.isEditMode = false;
    this.selectedMachine = null;
    this.machineForm.reset({ isActive: true });
    this.modalService.open(template, { centered: true, backdrop: 'static' });
  }

  openEditModal(template: TemplateRef<any>, machine: Machine): void {
    this.isEditMode = true;
    this.selectedMachine = machine;
    this.machineForm.patchValue({
      code: machine.code,
      name: machine.name,
      location: machine.location || '',
      description: machine.description || '',
      isActive: machine.isActive
    });
    this.modalService.open(template, { centered: true, backdrop: 'static' });
  }

  openDeleteModal(template: TemplateRef<any>, machine: Machine): void {
    this.selectedMachine = machine;
    this.modalService.open(template, { centered: true });
  }

  saveMachine(modal: NgbModalRef): void {
    if (this.machineForm.invalid) return;

    this.isSaving.set(true);
    const formValue = this.machineForm.value;

    if (this.isEditMode && this.selectedMachine) {
      const updateData: UpdateMachineDto = {
        code: formValue.code,
        name: formValue.name,
        location: formValue.location || undefined,
        description: formValue.description || undefined,
        isActive: formValue.isActive
      };

      this.machineService.update(this.selectedMachine.id, updateData).subscribe({
        next: () => {
          this.loadMachines();
          this.isSaving.set(false);
          modal.close();
        },
        error: (error) => {
          console.error('Error updating machine:', error);
          this.isSaving.set(false);
        }
      });
    } else {
      const createData: CreateMachineDto = {
        code: formValue.code,
        name: formValue.name,
        location: formValue.location || undefined,
        description: formValue.description || undefined
      };

      this.machineService.create(createData).subscribe({
        next: () => {
          this.loadMachines();
          this.isSaving.set(false);
          modal.close();
        },
        error: (error) => {
          console.error('Error creating machine:', error);
          this.isSaving.set(false);
        }
      });
    }
  }

  confirmDelete(modal: NgbModalRef): void {
    if (!this.selectedMachine) return;

    this.isDeleting.set(true);
    this.machineService.delete(this.selectedMachine.id).subscribe({
      next: () => {
        this.loadMachines();
        this.isDeleting.set(false);
        modal.close();
      },
      error: (error) => {
        console.error('Error deleting machine:', error);
        this.isDeleting.set(false);
      }
    });
  }
}
