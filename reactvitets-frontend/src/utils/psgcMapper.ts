import type { SelectOption } from "../types/select";

interface Item {
  code: string | number;
  name: string;
}

export const mapToSelectOptions = (items: Item[]): SelectOption[] =>
  items.map((item) => ({
    value: String(item.code), // <-- convert to string
    label: item.name,
  }));
