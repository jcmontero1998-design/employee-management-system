export interface Address {
  street: string;
  province: string;
  municipality: string;
  barangay: string;
  zipcode: string;
}
export interface Employee {
  id?: number;
  email: string;
  contact: string;
  firstname: string;
  middlename?: string;
  lastname: string;
  extension?: string;
  status: "hired" | "terminated" | "resigned" | "onboarding";
  address: Address;
  gender: "male" | "female" | "other";
  birthdate?: Date | string | null;
  birthplace: string;
  civil_status: "married" | "widowed" | "single";
  department_id: number | null;
  position_id?: number | null;
  department_name: string;
  position_name: string;
  
}
