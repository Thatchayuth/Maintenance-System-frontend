import { Component, OnInit, signal, ViewChild, TemplateRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgbModal, NgbModalRef, NgbPaginationModule } from '@ng-bootstrap/ng-bootstrap';
import { UserService } from '../../../core/services';
import { User, Role, CreateUserDto, UpdateUserDto } from '../../../models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, NgbPaginationModule],
  template: `
    <div class="container-fluid py-4">
      <!-- Page Header -->
      <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 class="h3 mb-1">
            <i class="fas fa-users me-2 text-primary"></i>
            User Management
          </h1>
          <p class="text-muted mb-0">Manage system users and their roles</p>
        </div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline-secondary" (click)="loadUsers()">
            <i class="fas fa-sync me-2"></i>
            Refresh
          </button>
          <button class="btn btn-primary" (click)="openCreateModal(userModal)">
            <i class="fas fa-plus me-2"></i>
            Add User
          </button>
        </div>
      </div>

      <!-- Filters Card -->
      <div class="card shadow-sm mb-4">
        <div class="card-body">
          <div class="row g-3">
            <div class="col-12 col-md-4">
              <div class="input-group">
                <span class="input-group-text">
                  <i class="fas fa-search"></i>
                </span>
                <input
                  type="text"
                  class="form-control"
                  placeholder="Search users..."
                  [(ngModel)]="searchTerm"
                  (ngModelChange)="applyFilter()"
                />
              </div>
            </div>
            <div class="col-12 col-md-3">
              <select class="form-select" [(ngModel)]="roleFilter" (ngModelChange)="applyFilter()">
                <option value="">All Roles</option>
                <option value="ADMIN">Admin</option>
                <option value="TECHNICIAN">Technician</option>
                <option value="USER">User</option>
              </select>
            </div>
            <div class="col-12 col-md-3">
              <select class="form-select" [(ngModel)]="statusFilter" (ngModelChange)="applyFilter()">
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div class="col-12 col-md-2">
              <button class="btn btn-outline-secondary w-100" (click)="clearFilters()">
                <i class="fas fa-times me-2"></i>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Users Table Card -->
      <div class="card shadow-sm">
        <div class="card-header bg-white py-3">
          <div class="d-flex justify-content-between align-items-center">
            <h5 class="mb-0">
              <i class="fas fa-list me-2"></i>
              Users List
            </h5>
            <span class="badge bg-primary">{{ filteredUsers().length }} users</span>
          </div>
        </div>
        <div class="card-body p-0">
          @if (isLoading()) {
            <div class="d-flex justify-content-center align-items-center py-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Loading...</span>
              </div>
            </div>
          } @else if (paginatedUsers().length === 0) {
            <div class="text-center py-5">
              <i class="fas fa-users fa-3x text-muted mb-3"></i>
              <p class="text-muted mb-0">No users found</p>
            </div>
          } @else {
            <div class="table-responsive">
              <table class="table table-hover align-middle mb-0">
                <thead class="bg-light">
                  <tr>
                    <th class="ps-4">User</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th class="text-end pe-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  @for (user of paginatedUsers(); track user.id) {
                    <tr>
                      <td class="ps-4">
                        <div class="d-flex align-items-center">
                          <div class="avatar-circle me-3" [class]="getAvatarClass(user.role)">
                            <i [class]="getRoleIcon(user.role)"></i>
                          </div>
                          <div>
                            <div class="fw-semibold">{{ user.fullName }}</div>
                            <small class="text-muted">&#64;{{ user.username }}</small>
                          </div>
                        </div>
                      </td>
                      <td>{{ user.email }}</td>
                      <td>
                        <span class="badge" [class]="getRoleBadgeClass(user.role)">
                          <i [class]="getRoleIcon(user.role)" class="me-1"></i>
                          {{ user.role }}
                        </span>
                      </td>
                      <td>
                        <span class="badge" [class]="user.isActive ? 'bg-success' : 'bg-secondary'">
                          <i class="fas" [class.fa-check]="user.isActive" [class.fa-times]="!user.isActive" class="me-1"></i>
                          {{ user.isActive ? 'Active' : 'Inactive' }}
                        </span>
                      </td>
                      <td>
                        <small class="text-muted">{{ user.createdAt | date:'mediumDate' }}</small>
                      </td>
                      <td class="text-end pe-4">
                        <div class="btn-group btn-group-sm">
                          <button 
                            class="btn btn-outline-primary"
                            (click)="openEditModal(userModal, user)"
                            title="Edit"
                          >
                            <i class="fas fa-edit"></i>
                          </button>
                          <button 
                            class="btn btn-outline-danger"
                            (click)="openDeleteModal(deleteModal, user)"
                            title="Delete"
                          >
                            <i class="fas fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
        
        <!-- Pagination -->
        @if (filteredUsers().length > pageSize) {
          <div class="card-footer bg-white">
            <div class="d-flex justify-content-between align-items-center">
              <div class="text-muted small">
                Showing {{ (currentPage - 1) * pageSize + 1 }} to {{ Math.min(currentPage * pageSize, filteredUsers().length) }} of {{ filteredUsers().length }} entries
              </div>
              <ngb-pagination
                [collectionSize]="filteredUsers().length"
                [(page)]="currentPage"
                [pageSize]="pageSize"
                [maxSize]="5"
                [rotate]="true"
                [boundaryLinks]="true"
              ></ngb-pagination>
            </div>
          </div>
        }
      </div>
    </div>

    <!-- User Modal (Create/Edit) -->
    <ng-template #userModal let-modal>
      <div class="modal-header">
        <h5 class="modal-title">
          <i class="fas" [class.fa-plus]="!editingUser" [class.fa-edit]="editingUser" class="me-2"></i>
          {{ editingUser ? 'Edit User' : 'Create New User' }}
        </h5>
        <button type="button" class="btn-close" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <form [formGroup]="userForm">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label">
                <i class="fas fa-user me-1"></i>
                Full Name <span class="text-danger">*</span>
              </label>
              <input
                type="text"
                class="form-control"
                formControlName="fullName"
                placeholder="Enter full name"
                [class.is-invalid]="userForm.get('fullName')?.invalid && userForm.get('fullName')?.touched"
              />
              @if (userForm.get('fullName')?.invalid && userForm.get('fullName')?.touched) {
                <div class="invalid-feedback">Full name is required</div>
              }
            </div>
            <div class="col-md-6">
              <label class="form-label">
                <i class="fas fa-id-badge me-1"></i>
                Username <span class="text-danger">*</span>
              </label>
              <input
                type="text"
                class="form-control"
                formControlName="username"
                placeholder="Enter username"
                [class.is-invalid]="userForm.get('username')?.invalid && userForm.get('username')?.touched"
              />
              @if (userForm.get('username')?.invalid && userForm.get('username')?.touched) {
                <div class="invalid-feedback">Username is required (min 3 characters)</div>
              }
            </div>
            <div class="col-12">
              <label class="form-label">
                <i class="fas fa-envelope me-1"></i>
                Email <span class="text-danger">*</span>
              </label>
              <input
                type="email"
                class="form-control"
                formControlName="email"
                placeholder="Enter email address"
                [class.is-invalid]="userForm.get('email')?.invalid && userForm.get('email')?.touched"
              />
              @if (userForm.get('email')?.invalid && userForm.get('email')?.touched) {
                <div class="invalid-feedback">Valid email is required</div>
              }
            </div>
            @if (!editingUser) {
              <div class="col-12">
                <label class="form-label">
                  <i class="fas fa-lock me-1"></i>
                  Password <span class="text-danger">*</span>
                </label>
                <input
                  type="password"
                  class="form-control"
                  formControlName="password"
                  placeholder="Enter password"
                  [class.is-invalid]="userForm.get('password')?.invalid && userForm.get('password')?.touched"
                />
                @if (userForm.get('password')?.invalid && userForm.get('password')?.touched) {
                  <div class="invalid-feedback">Password is required (min 6 characters)</div>
                }
              </div>
            }
            <div class="col-md-6">
              <label class="form-label">
                <i class="fas fa-user-shield me-1"></i>
                Role <span class="text-danger">*</span>
              </label>
              <select class="form-select" formControlName="role">
                <option value="USER">User</option>
                <option value="TECHNICIAN">Technician</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            @if (editingUser) {
              <div class="col-md-6">
                <label class="form-label">
                  <i class="fas fa-toggle-on me-1"></i>
                  Status
                </label>
                <select class="form-select" formControlName="isActive">
                  <option [ngValue]="true">Active</option>
                  <option [ngValue]="false">Inactive</option>
                </select>
              </div>
            }
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">
          <i class="fas fa-times me-2"></i>
          Cancel
        </button>
        <button 
          type="button" 
          class="btn btn-primary" 
          (click)="saveUser()"
          [disabled]="userForm.invalid || isSaving()"
        >
          @if (isSaving()) {
            <span class="spinner-border spinner-border-sm me-2"></span>
            Saving...
          } @else {
            <i class="fas fa-save me-2"></i>
            {{ editingUser ? 'Update' : 'Create' }}
          }
        </button>
      </div>
    </ng-template>

    <!-- Delete Confirmation Modal -->
    <ng-template #deleteModal let-modal>
      <div class="modal-header bg-danger text-white">
        <h5 class="modal-title">
          <i class="fas fa-exclamation-triangle me-2"></i>
          Confirm Delete
        </h5>
        <button type="button" class="btn-close btn-close-white" (click)="modal.dismiss()"></button>
      </div>
      <div class="modal-body">
        <p class="mb-3">Are you sure you want to delete this user?</p>
        @if (userToDelete) {
          <div class="card bg-light">
            <div class="card-body">
              <div class="d-flex align-items-center">
                <div class="avatar-circle me-3" [class]="getAvatarClass(userToDelete.role)">
                  <i [class]="getRoleIcon(userToDelete.role)"></i>
                </div>
                <div>
                  <div class="fw-semibold">{{ userToDelete.fullName }}</div>
                  <small class="text-muted">{{ userToDelete.email }}</small>
                </div>
              </div>
            </div>
          </div>
        }
        <div class="alert alert-warning mt-3 mb-0">
          <i class="fas fa-info-circle me-2"></i>
          This action cannot be undone.
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" (click)="modal.dismiss()">
          <i class="fas fa-times me-2"></i>
          Cancel
        </button>
        <button 
          type="button" 
          class="btn btn-danger" 
          (click)="confirmDelete()"
          [disabled]="isSaving()"
        >
          @if (isSaving()) {
            <span class="spinner-border spinner-border-sm me-2"></span>
            Deleting...
          } @else {
            <i class="fas fa-trash me-2"></i>
            Delete
          }
        </button>
      </div>
    </ng-template>
  `,
  styles: [`
    .avatar-circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
    }
    
    .avatar-admin {
      background-color: rgba(220, 53, 69, 0.1);
      color: #dc3545;
    }
    
    .avatar-technician {
      background-color: rgba(13, 110, 253, 0.1);
      color: #0d6efd;
    }
    
    .avatar-user {
      background-color: rgba(108, 117, 125, 0.1);
      color: #6c757d;
    }
    
    .table th {
      font-weight: 600;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #dee2e6;
    }
    
    .table td {
      vertical-align: middle;
    }

    .btn-group-sm .btn {
      padding: 0.25rem 0.5rem;
    }
  `]
})
export class AdminUsersComponent implements OnInit {
  @ViewChild('userModal') userModal!: TemplateRef<any>;
  @ViewChild('deleteModal') deleteModal!: TemplateRef<any>;
  
  Math = Math;
  
  users = signal<User[]>([]);
  filteredUsers = signal<User[]>([]);
  isLoading = signal(false);
  isSaving = signal(false);
  
  searchTerm = '';
  roleFilter = '';
  statusFilter = '';
  
  currentPage = 1;
  pageSize = 10;
  
  userForm!: FormGroup;
  editingUser: User | null = null;
  userToDelete: User | null = null;
  
  private modalRef: NgbModalRef | null = null;

  constructor(
    private userService: UserService,
    private modalService: NgbModal,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  private initForm(): void {
    this.userForm = this.fb.group({
      fullName: ['', Validators.required],
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['USER', Validators.required],
      isActive: [true]
    });
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.userService.getAll().subscribe({
      next: (users) => {
        this.users.set(users);
        this.applyFilter();
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading users:', error);
        this.isLoading.set(false);
      }
    });
  }

  applyFilter(): void {
    let filtered = this.users();

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(user =>
        user.fullName.toLowerCase().includes(term) ||
        user.username.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
      );
    }

    if (this.roleFilter) {
      filtered = filtered.filter(user => user.role === this.roleFilter);
    }

    if (this.statusFilter) {
      const isActive = this.statusFilter === 'active';
      filtered = filtered.filter(user => user.isActive === isActive);
    }

    this.filteredUsers.set(filtered);
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.roleFilter = '';
    this.statusFilter = '';
    this.applyFilter();
  }

  paginatedUsers(): User[] {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredUsers().slice(start, end);
  }

  openCreateModal(modal: TemplateRef<any>): void {
    this.editingUser = null;
    this.userForm.reset({ role: 'USER', isActive: true });
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
    this.modalRef = this.modalService.open(modal, { size: 'lg', centered: true });
  }

  openEditModal(modal: TemplateRef<any>, user: User): void {
    this.editingUser = user;
    this.userForm.patchValue({
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    });
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
    this.modalRef = this.modalService.open(modal, { size: 'lg', centered: true });
  }

  openDeleteModal(modal: TemplateRef<any>, user: User): void {
    this.userToDelete = user;
    this.modalRef = this.modalService.open(modal, { centered: true });
  }

  saveUser(): void {
    if (this.userForm.invalid) return;

    this.isSaving.set(true);
    const formValue = this.userForm.value;

    if (this.editingUser) {
      const updateData: UpdateUserDto = {
        fullName: formValue.fullName,
        username: formValue.username,
        email: formValue.email,
        role: formValue.role,
        isActive: formValue.isActive
      };

      this.userService.update(this.editingUser.id, updateData).subscribe({
        next: () => {
          this.loadUsers();
          this.modalRef?.close();
          this.isSaving.set(false);
        },
        error: (error) => {
          console.error('Error updating user:', error);
          this.isSaving.set(false);
        }
      });
    } else {
      const createData: CreateUserDto = {
        fullName: formValue.fullName,
        username: formValue.username,
        email: formValue.email,
        password: formValue.password,
        role: formValue.role
      };

      this.userService.create(createData).subscribe({
        next: () => {
          this.loadUsers();
          this.modalRef?.close();
          this.isSaving.set(false);
        },
        error: (error) => {
          console.error('Error creating user:', error);
          this.isSaving.set(false);
        }
      });
    }
  }

  confirmDelete(): void {
    if (!this.userToDelete) return;

    this.isSaving.set(true);
    this.userService.delete(this.userToDelete.id).subscribe({
      next: () => {
        this.loadUsers();
        this.modalRef?.close();
        this.userToDelete = null;
        this.isSaving.set(false);
      },
      error: (error) => {
        console.error('Error deleting user:', error);
        this.isSaving.set(false);
      }
    });
  }

  getRoleIcon(role: Role | string): string {
    switch (role) {
      case 'ADMIN': return 'fas fa-user-shield';
      case 'TECHNICIAN': return 'fas fa-hard-hat';
      default: return 'fas fa-user';
    }
  }

  getRoleBadgeClass(role: Role | string): string {
    switch (role) {
      case 'ADMIN': return 'bg-danger';
      case 'TECHNICIAN': return 'bg-primary';
      default: return 'bg-secondary';
    }
  }

  getAvatarClass(role: Role | string): string {
    switch (role) {
      case 'ADMIN': return 'avatar-circle avatar-admin';
      case 'TECHNICIAN': return 'avatar-circle avatar-technician';
      default: return 'avatar-circle avatar-user';
    }
  }
}
