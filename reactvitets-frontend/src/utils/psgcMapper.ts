import type { SelectOption } from "../types/select";

export const mapToSelectOptions = (items: any[]): SelectOption[] =>
  items.map(item => ({
    value: item.code,
    label: item.name,
  }));
