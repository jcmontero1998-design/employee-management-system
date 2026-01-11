export type PermissionGroup = {
  name: string;
  key: string; 
};

export const HumanResource: PermissionGroup[] = [
  { name: "Applicant", key: "Applicant" },
  { name: "Employee", key: "Employee" },
];

export const AdminTable: PermissionGroup[] = [
  { name: "Department", key: "Department" },
  { name: "Position", key: "Position" },
];

export const Configuration: PermissionGroup[] = [
  { name: "Users", key: "Users" },
  { name: "Profile", key: "Profile" },
  { name: "User Permission", key: "UserPermission" },
];

export const PermissionSections: Record<string, PermissionGroup[]> = {
  "Human Resource": HumanResource,
  "Admin Table": AdminTable,
  Configuration: Configuration,
};
