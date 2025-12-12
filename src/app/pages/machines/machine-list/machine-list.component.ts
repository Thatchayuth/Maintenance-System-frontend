import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { MachineService, NotificationService } from '../../../core/services';
import { Machine } from '../../../models';

@Component({
  selector: 'app-machine-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbPaginationModule],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h3 mb-0 fw-bold">Machines Management</h1>
        <button class="btn btn-primary" (click)="openModal()">
          <i class="fas fa-plus me-2"></i>
          Add Machine
        </button>
      </div>

      <div class="card shadow-sm">
        <!-- Search -->
        <div class="card-header bg-white py-3">
          <div class="row">
            <div class="col-md-4">
              <div class="input-group">
                <span class="input-group-text bg-white">
                  <i class="fas fa-search text-muted"></i>
                </span>
                <input type="text" class="form-control" placeholder="Search machines..."
                       [(ngModel)]="searchTerm" (input)="applyFilter()">
              </div>
            </div>
          </div>
        </div>

        @if (isLoading()) {
          <div class="d-flex justify-content-center align-items-center py-5">
            <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Loading...</span>
            </div>
          </div>
        } @else {
          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('code')">
                    Code
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('name')">
                    Name
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('location')">
                    Location
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col" class="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (machine of paginatedMachines; track machine.id) {
                  <tr>
                    <td>
                      <span class="font-monospace bg-light px-2 py-1 rounded">{{ machine.code }}</span>
                    </td>
                    <td>{{ machine.name }}</td>
                    <td>{{ machine.location || '-' }}</td>
                    <td>
                      <span class="badge" [ngClass]="machine.isActive ? 'bg-success' : 'bg-secondary'">
                        {{ machine.isActive ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="text-center">
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openModal(machine)"
                              title="Edit">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" (click)="deleteMachine(machine)"
                              title="Delete">
                        <i class="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="text-center py-5">
                      <i class="fas fa-cogs text-muted fs-1 mb-3 d-block"></i>
                      <p class="text-muted mb-0">No machines found</p>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (filteredMachines.length > 0) {
            <div class="card-footer bg-white d-flex justify-content-between align-items-center">
              <div class="text-muted small">
                Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredMachines.length }} entries
              </div>
              <ngb-pagination
                [collectionSize]="filteredMachines.length"
                [(page)]="currentPage"
                [pageSize]="pageSize"
                [maxSize]="5"
                [boundaryLinks]="true">
              </ngb-pagination>
            </div>
          }
        }
      </div>
    </div>

    <!-- Machine Modal Template -->
    <ng-template #machineModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title fw-semibold">{{ isEdit ? 'Edit Machine' : 'Add Machine' }}</h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="form">
          <div class="mb-3">
            <label class="form-label">Code <span class="text-danger">*</span></label>
            <input type="text" class="form-control" formControlName="code" placeholder="e.g., MCH-001"
                   [class.is-invalid]="form.get('code')?.invalid && form.get('code')?.touched">
            @if (form.get('code')?.hasError('required') && form.get('code')?.touched) {
              <div class="invalid-feedback">Code is required</div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label">Name <span class="text-danger">*</span></label>
            <input type="text" class="form-control" formControlName="name" placeholder="Machine name"
                   [class.is-invalid]="form.get('name')?.invalid && form.get('name')?.touched">
            @if (form.get('name')?.hasError('required') && form.get('name')?.touched) {
              <div class="invalid-feedback">Name is required</div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label">Location</label>
            <input type="text" class="form-control" formControlName="location" 
                   placeholder="e.g., Building A, Floor 2">
          </div>

          <div class="mb-3">
            <label class="form-label">Description</label>
            <textarea class="form-control" formControlName="description" rows="3"></textarea>
          </div>

          @if (isEdit) {
            <div class="form-check form-switch">
              <input class="form-check-input" type="checkbox" formControlName="isActive" id="isActiveSwitch">
              <label class="form-check-label" for="isActiveSwitch">Active</label>
            </div>
          }
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">Cancel</button>
        <button type="button" class="btn btn-primary" (click)="save()" 
                [disabled]="isSubmitting() || form.invalid">
          @if (isSubmitting()) {
            <span class="spinner-border spinner-border-sm me-2" role="status"></span>
          }
          {{ isEdit ? 'Update' : 'Create' }}
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .cursor-pointer { cursor: pointer; }
    .cursor-pointer:hover { background-color: #f8f9fa; }
  `]
})
export class MachineListComponent implements OnInit {
  machines: Machine[] = [];
  filteredMachines: Machine[] = [];
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  isLoading = signal(true);
  isSubmitting = signal(false);
  
  form!: FormGroup;
  isEdit = false;
  editingMachine: Machine | null = null;
  private modalRef: NgbModalRef | null = null;

  constructor(
    private machineService: MachineService,
    private NotificationService: NotificationService,
    private modalService: NgbModal,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadMachines();
  }

  initForm(machine?: Machine): void {
    this.form = this.fb.group({
      code: [machine?.code || '', [Validators.required]],
      name: [machine?.name || '', [Validators.required]],
      location: [machine?.location || ''],
      description: [machine?.description || ''],
      isActive: [machine?.isActive ?? true],
    });
  }

  loadMachines(): void {
    this.isLoading.set(true);
    this.machineService.getAll().subscribe({
      next: (data) => {
        this.machines = data;
        this.applyFilter();
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  applyFilter(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredMachines = this.machines.filter(m =>
      m.code.toLowerCase().includes(term) ||
      m.name.toLowerCase().includes(term) ||
      (m.location?.toLowerCase().includes(term) ?? false)
    );
    this.currentPage = 1;
  }

  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    
    this.filteredMachines.sort((a: any, b: any) => {
      const valA = a[column] || '';
      const valB = b[column] || '';
      const comparison = valA.toString().localeCompare(valB.toString());
      return this.sortDirection === 'asc' ? comparison : -comparison;
    });
  }

  get startIndex(): number {
    return (this.currentPage - 1) * this.pageSize;
  }

  get endIndex(): number {
    return Math.min(this.startIndex + this.pageSize, this.filteredMachines.length);
  }

  get paginatedMachines(): Machine[] {
    return this.filteredMachines.slice(this.startIndex, this.endIndex);
  }

  openModal(machine?: Machine): void {
    this.isEdit = !!machine;
    this.editingMachine = machine || null;
    this.initForm(machine);
    
    const machineModal = document.querySelector('ng-template');
    this.modalRef = this.modalService.open(machineModal, { centered: true, size: 'md' });
  }

  deleteMachine(machine: Machine): void {
    if (confirm(`Are you sure you want to delete machine "${machine.name}"?`)) {
      this.machineService.delete(machine.id).subscribe({
        next: () => {
          this.NotificationService.success('Machine deleted successfully');
          this.loadMachines();
        },
      });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const operation = this.isEdit
      ? this.machineService.update(this.editingMachine!.id, this.form.value)
      : this.machineService.create(this.form.value);

    operation.subscribe({
      next: () => {
        this.NotificationService.success(`Machine ${this.isEdit ? 'updated' : 'created'} successfully`);
        this.modalRef?.close();
        this.loadMachines();
        this.isSubmitting.set(false);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
