interface Employee {
  firstname: string;
  middlename?: string;
  lastname: string;
  extension?: string;
}

export function formatFullname(
  employee?: Employee,
  format:
    | "last_first_middle"
    | "first_middle_last"
    | "first_last"
    | "last_first" = "last_first_middle"
): string {
  if (!employee) return "";
  const { firstname, middlename, lastname, extension } = employee;
  let fullname = "";
  switch (format) {
    case "first_middle_last": {
      fullname = firstname;
      if (middlename) fullname += ` ${middlename.charAt(0)}.`;
      fullname += ` ${lastname}`;
      break;
    }
    case "first_last": {
      fullname = `${firstname} ${lastname}`;
      break;
    }
    case "last_first": {
      fullname = `${lastname}, ${firstname}`;
      if (middlename) fullname += ` ${middlename}`;
      break;
    }
    default: // last_first_middle
      fullname = `${lastname}`;
      if (extension) fullname += ` ${extension}.`;
      fullname += `, ${firstname}`;
      if (middlename) fullname += ` ${middlename}`;
      break;
  }
  return fullname;
}
