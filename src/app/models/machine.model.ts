export interface Machine {
  id: string;
  code: string;
  name: string;
  description?: string;
  location?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateMachineDto {
  code: string;
  name: string;
  description?: string;
  location?: string;
}

export interface UpdateMachineDto {
  code?: string;
  name?: string;
  description?: string;
  location?: string;
  isActive?: boolean;
}
