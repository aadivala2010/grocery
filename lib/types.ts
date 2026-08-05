import type { ComponentType } from "react";
import { PantryIcon, FreezerIcon, FridgeIcon, CartIcon } from "@/components/icons";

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

export const CATEGORIES: {
  key: Category;
  label: string;
  short: string;
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  /** CSS var holding the per-theme accent (see globals.css) */
  accent: string;
  empty: string;
}[] = [
  {
    key: "pantry",
    label: "Pantry",
    short: "Pantry",
    Icon: PantryIcon,
    accent: "--cat-pantry",
    empty: "Dry goods, tins and staples land here.",
  },
  {
    key: "freezer",
    label: "Freezer",
    short: "Freezer",
    Icon: FreezerIcon,
    accent: "--cat-freezer",
    empty: "Track what's frozen so nothing gets buried.",
  },
  {
    key: "fridge",
    label: "Fridge",
    short: "Fridge",
    Icon: FridgeIcon,
    accent: "--cat-fridge",
    empty: "Keep an eye on the fresh stuff.",
  },
  {
    key: "shopping_list",
    label: "Shopping List",
    short: "Shopping",
    Icon: CartIcon,
    accent: "--cat-shopping_list",
    empty: "Add what you need on the next run.",
  },
];

export const isCategory = (v: string | null): v is Category =>
  CATEGORIES.some((c) => c.key === v);
