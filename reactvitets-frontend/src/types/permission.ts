export interface Permission {
  id?: number;
  name: string;
  permissions: string[];
  status: "active" | "inactive";
}
