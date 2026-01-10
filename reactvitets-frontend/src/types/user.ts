export interface User {
  id: number;
  email: string;
  password?: string;
  confirmPassword?: string;
  lastname: string;
  firstname: string;
  middlename?: string;
  extension?: string;
}