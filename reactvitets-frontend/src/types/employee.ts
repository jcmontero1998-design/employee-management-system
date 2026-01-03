export interface Employee {
  id?: number;
  name: string;
  email: string;
  firstname: string;
  middlename?: string;
  lastname: string;
  extension?: string;
  status: "hired" | "terminated" | "resigned" | "onboarding";
}
