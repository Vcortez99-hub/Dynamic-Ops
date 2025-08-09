export type UserRole = 'operator' | 'supervisor' | 'admin' | 'manager';

export type Permission = 
  | 'chat:read'
  | 'chat:write'
  | 'quotes:read'
  | 'quotes:admin'
  | 'reports:read'
  | 'reports:write'
  | 'users:read'
  | 'users:write'
  | 'admin:write';

export interface User {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  active: boolean;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  department: string;
  permissions?: Permission[];
}

export interface UpdateUserRequest {
  name?: string;
  role?: UserRole;
  department?: string;
  active?: boolean;
  permissions?: Permission[];
}

export interface UserSafeObject {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department: string;
  permissions: Permission[];
}