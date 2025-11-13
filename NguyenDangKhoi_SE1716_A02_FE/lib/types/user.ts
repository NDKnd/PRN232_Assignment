// User related types and interfaces

export interface User {
  id: string;
  email: string;
  name: string;
  role: "Admin" | "Staff" | "Lecturer";
}

export interface LoginResponse {
  token: string;
  user?: User | null;
}

// Backend account interface (from API)
export interface BackendAccount {
  accountId?: number;
  accountName?: string;
  accountEmail?: string;
  accountRole?: number; // 0 = Admin, 1 = Staff, 2 = Lecturer
  id?: string;
  name?: string;
  email?: string;
  role?: string;
}

// Frontend account interface (transformed)
export interface Account {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Staff" | "Lecturer";
}
