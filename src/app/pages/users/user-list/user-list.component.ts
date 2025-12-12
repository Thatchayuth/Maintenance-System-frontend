import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { UserService, NotificationService } from '../../../core/services';
import { User, Role } from '../../../models';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbPaginationModule],
  template: `
    <div class="container-fluid py-4">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h1 class="h3 mb-0 fw-bold">Users Management</h1>
        <button class="btn btn-primary" (click)="openModal()">
          <i class="fas fa-plus me-2"></i>
          Add User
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
                <input type="text" class="form-control" placeholder="Search users..."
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
                  <th scope="col" class="cursor-pointer" (click)="sortBy('username')">
                    Username
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('fullName')">
                    Full Name
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('email')">
                    Email
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col" class="cursor-pointer" (click)="sortBy('role')">
                    Role
                    <i class="fas fa-sort ms-1 text-muted"></i>
                  </th>
                  <th scope="col">Status</th>
                  <th scope="col" class="text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (user of paginatedUsers; track user.id) {
                  <tr>
                    <td>
                      <div class="d-flex align-items-center gap-3">
                        <div class="rounded-circle bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
                             style="width: 40px; height: 40px;">
                          <span class="text-primary fw-medium">{{ user.fullName ? user.fullName.charAt(0).toUpperCase() : '?' }}</span>
                        </div>
                        <span>{{ user.username }}</span>
                      </div>
                    </td>
                    <td>{{ user.fullName }}</td>
                    <td>{{ user.email }}</td>
                    <td>
                      <span class="badge" [ngClass]="getRoleBadgeClass(user.role)">
                        {{ user.role }}
                      </span>
                    </td>
                    <td>
                      <span class="badge" [ngClass]="user.isActive ? 'bg-success' : 'bg-secondary'">
                        {{ user.isActive ? 'Active' : 'Inactive' }}
                      </span>
                    </td>
                    <td class="text-center">
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openModal(user)"
                              title="Edit">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="btn btn-sm btn-outline-danger" (click)="deleteUser(user)"
                              [disabled]="user.role === 'ADMIN'" title="Delete">
                        <i class="fas fa-trash"></i>
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="text-center py-5">
                      <i class="fas fa-users text-muted fs-1 mb-3 d-block"></i>
                      <p class="text-muted mb-0">No users found</p>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          @if (filteredUsers.length > 0) {
            <div class="card-footer bg-white d-flex justify-content-between align-items-center">
              <div class="text-muted small">
                Showing {{ startIndex + 1 }} to {{ endIndex }} of {{ filteredUsers.length }} entries
              </div>
              <ngb-pagination
                [collectionSize]="filteredUsers.length"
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

    <!-- User Modal Template -->
    <ng-template #userModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title fw-semibold">{{ isEdit ? 'Edit User' : 'Add User' }}</h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="form">
          <div class="mb-3">
            <label class="form-label">Username <span class="text-danger">*</span></label>
            <input type="text" class="form-control" formControlName="username" placeholder="Enter username"
                   [class.is-invalid]="form.get('username')?.invalid && form.get('username')?.touched">
            @if (form.get('username')?.hasError('required') && form.get('username')?.touched) {
              <div class="invalid-feedback">Username is required</div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label">Full Name <span class="text-danger">*</span></label>
            <input type="text" class="form-control" formControlName="fullName" placeholder="Enter full name"
                   [class.is-invalid]="form.get('fullName')?.invalid && form.get('fullName')?.touched">
            @if (form.get('fullName')?.hasError('required') && form.get('fullName')?.touched) {
              <div class="invalid-feedback">Full name is required</div>
            }
          </div>

          <div class="mb-3">
            <label class="form-label">Email <span class="text-danger">*</span></label>
            <input type="email" class="form-control" formControlName="email" placeholder="Enter email"
                   [class.is-invalid]="form.get('email')?.invalid && form.get('email')?.touched">
            @if (form.get('email')?.hasError('required') && form.get('email')?.touched) {
              <div class="invalid-feedback">Email is required</div>
            }
            @if (form.get('email')?.hasError('email') && form.get('email')?.touched) {
              <div class="invalid-feedback">Invalid email format</div>
            }
          </div>

          @if (!isEdit) {
            <div class="mb-3">
              <label class="form-label">Password <span class="text-danger">*</span></label>
              <input type="password" class="form-control" formControlName="password" placeholder="Enter password"
                     [class.is-invalid]="form.get('password')?.invalid && form.get('password')?.touched">
              @if (form.get('password')?.hasError('required') && form.get('password')?.touched) {
                <div class="invalid-feedback">Password is required</div>
              }
              @if (form.get('password')?.hasError('minlength') && form.get('password')?.touched) {
                <div class="invalid-feedback">Password must be at least 6 characters</div>
              }
            </div>
          }

          <div class="mb-3">
            <label class="form-label">Role <span class="text-danger">*</span></label>
            <select class="form-select" formControlName="role"
                    [class.is-invalid]="form.get('role')?.invalid && form.get('role')?.touched">
              <option value="USER">User</option>
              <option value="TECHNICIAN">Technician</option>
              <option value="ADMIN">Admin</option>
            </select>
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
export class UserListComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchTerm = '';
  currentPage = 1;
  pageSize = 10;
  sortColumn = '';
  sortDirection: 'asc' | 'desc' = 'asc';
  
  isLoading = signal(true);
  isSubmitting = signal(false);
  
  form!: FormGroup;
  isEdit = false;
  editingUser: User | null = null;
  private modalRef: NgbModalRef | null = null;

  constructor(
    private userService: UserService,
    private notificationService: NotificationService,
    private modalService: NgbModal,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  initForm(user?: User): void {
    this.form = this.fb.group({
      username: [user?.username || '', [Validators.required]],
      fullName: [user?.fullName || '', [Validators.required]],
      email: [user?.email || '', [Validators.required, Validators.email]],
      password: [{ value: '', disabled: !!user }, user ? [] : [Validators.required, Validators.minLength(6)]],
      role: [user?.role || 'USER', [Validators.required]],
      isActive: [user?.isActive ?? true],
    });
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: (data) => {
        this.users = data;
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
    this.filteredUsers = this.users.filter(u =>
      u.username.toLowerCase().includes(term) ||
      u.fullName.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.role.toLowerCase().includes(term)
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
    
    this.filteredUsers.sort((a: any, b: any) => {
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
    return Math.min(this.startIndex + this.pageSize, this.filteredUsers.length);
  }

  get paginatedUsers(): User[] {
    return this.filteredUsers.slice(this.startIndex, this.endIndex);
  }

  openModal(user?: User): void {
    this.isEdit = !!user;
    this.editingUser = user || null;
    this.initForm(user);
    
    const userModal = document.querySelector('ng-template');
    this.modalRef = this.modalService.open(userModal, { centered: true, size: 'md' });
  }

  deleteUser(user: User): void {
    if (confirm(`Are you sure you want to delete user "${user.fullName}"?`)) {
      this.userService.delete(user.id).subscribe({
        next: () => {
          this.notificationService.success('User deleted successfully');
          this.loadUsers();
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
    const formValue = this.form.getRawValue();
    
    const operation = this.isEdit
      ? this.userService.update(this.editingUser!.id, formValue)
      : this.userService.create(formValue);

    operation.subscribe({
      next: () => {
        this.notificationService.success(`User ${this.isEdit ? 'updated' : 'created'} successfully`);
        this.modalRef?.close();
        this.loadUsers();
        this.isSubmitting.set(false);
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }

  getRoleBadgeClass(role: Role): string {
    const classes: Record<Role, string> = {
      [Role.ADMIN]: 'bg-purple',
      [Role.TECHNICIAN]: 'bg-info',
      [Role.USER]: 'bg-secondary',
    };
    return classes[role] || 'bg-secondary';
  }
}
