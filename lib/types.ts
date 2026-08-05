export type Category = "pantry" | "freezer" | "fridge" | "shopping_list";

export interface GroceryItem {
  id: string;
  category: Category;
  name: string;
  quantity: string | null;
  notes: string | null;
  icon: string | null;
  checked: boolean;
  created_at: string;
  position: number | null;
}

export const CATEGORIES: { key: Category; label: string }[] = [
  { key: "pantry", label: "Pantry" },
  { key: "freezer", label: "Freezer" },
  { key: "fridge", label: "Fridge" },
  { key: "shopping_list", label: "Shopping List" },
];
