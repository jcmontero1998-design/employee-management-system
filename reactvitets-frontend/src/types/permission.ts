export interface Permission {
  id?: number;
  name: string;
  permissions: string[];
  status: "active" | "inactive";
}

export interface PermissionResponse {
  data: Permission[];
  total: number;
  page: number;
  perPage: number;
}
