"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ItemRow from "@/components/ItemRow";
import type { GroceryItem } from "@/lib/types";

export default function CategoryList({
  items,
  editMode,
  onToggle,
  onDelete,
  onUpdate,
}: {
  items: GroceryItem[];
  editMode: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>) => void;
}) {
  const [showChecked, setShowChecked] = useState(false);
  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center text-black/35 dark:text-white/35">
        <div className="text-3xl mb-2">🧺</div>
        <div className="text-sm">Nothing here yet</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {unchecked.map((item) => (
            <ItemRow
              key={item.id}
              item={item}
              editMode={editMode}
              onToggle={() => onToggle(item.id)}
              onDelete={() => onDelete(item.id)}
              onUpdate={(fields) => onUpdate(item.id, fields)}
            />
          ))}
        </AnimatePresence>
      </ul>

      {checked.length > 0 && (
        <div>
          <button
            onClick={() => setShowChecked((v) => !v)}
            className="flex items-center gap-1.5 text-xs font-medium text-black/40 dark:text-white/40 px-1 mb-2"
          >
            <motion.span animate={{ rotate: showChecked ? 90 : 0 }} className="inline-block">
              ›
            </motion.span>
            Checked ({checked.length})
          </button>
          <AnimatePresence initial={false}>
            {showChecked && (
              <motion.ul
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex flex-col gap-2 overflow-hidden"
              >
                {checked.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    editMode={editMode}
                    onToggle={() => onToggle(item.id)}
                    onDelete={() => onDelete(item.id)}
                    onUpdate={(fields) => onUpdate(item.id, fields)}
                  />
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
