import type { Role } from '../constants/roles.js';

export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}
