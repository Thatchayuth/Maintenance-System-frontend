import { User } from './user.model';
import { Machine } from './machine.model';

export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum Status {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELED = 'CANCELED',
}

export interface MaintenanceRequest {
  id: string;
  machineId: string;
  requestedBy: string;
  assignedTo?: string | null;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  machine?: Machine;
  requestedByUser?: User;
  assignedToUser?: User | null;
  logs?: MaintenanceLog[];
}

export interface MaintenanceLog {
  id: string;
  requestId: string;
  actionBy: string;
  message: string;
  createdAt: string;
  actionByUser?: User;
}

export interface CreateMaintenanceRequestDto {
  machineId: string;
  title: string;
  description: string;
  priority?: Priority;
  imageUrl?: string;
}

export interface UpdateMaintenanceRequestDto {
  machineId?: string;
  title?: string;
  description?: string;
  priority?: Priority;
  imageUrl?: string;
}

export interface FilterMaintenanceRequestDto {
  machineId?: string;
  priority?: Priority;
  status?: Status;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface RequestStats {
  total: number;
  open: number;
  inProgress: number;
  completed: number;
  canceled: number;
}
