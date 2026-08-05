"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ItemRow from "@/components/ItemRow";
import { ChevronIcon, PlusIcon } from "@/components/icons";
import type { CATEGORIES, GroceryItem } from "@/lib/types";

type Meta = (typeof CATEGORIES)[number];

export default function CategoryList({
  items,
  meta,
  loading,
  editMode,
  onToggle,
  onDelete,
  onUpdate,
  onAdd,
}: {
  items: GroceryItem[];
  meta: Meta;
  loading: boolean;
  editMode: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>) => void;
  onAdd: () => void;
}) {
  const [showChecked, setShowChecked] = useState(false);
  const unchecked = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);

  if (loading) {
    return (
      <ul className="flex flex-col gap-2" aria-busy="true" aria-label="Loading items">
        {[0, 1, 2, 3].map((i) => (
          <li
            key={i}
            className="h-[62px] rounded-2xl bg-surface border border-border animate-pulse"
            style={{ animationDelay: `${i * 90}ms`, opacity: 1 - i * 0.18 }}
          />
        ))}
      </ul>
    );
  }

  if (items.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="flex flex-col items-center text-center px-6 py-16"
      >
        <span
          className="w-16 h-16 rounded-2xl grid place-items-center mb-4"
          style={{ background: `rgb(var(${meta.accent}) / 0.12)`, color: `rgb(var(${meta.accent}))` }}
        >
          <meta.Icon className="w-8 h-8" strokeWidth={1.5} />
        </span>
        <h2 className="text-[17px] font-bold tracking-tight">{meta.label} is empty</h2>
        <p className="text-[14px] text-fg-muted mt-1 max-w-[34ch] leading-relaxed">{meta.empty}</p>
        <button
          onClick={onAdd}
          className="mt-5 h-11 pl-3.5 pr-4 rounded-xl inline-flex items-center gap-1.5 text-[14px] font-semibold
            text-primary-fg shadow-md active:scale-[0.97] transition-transform"
          style={{ background: "rgb(var(--primary))" }}
        >
          <PlusIcon className="w-[18px] h-[18px]" />
          Add the first item
        </button>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {unchecked.length > 0 ? (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {unchecked.map((item) => (
              <ItemRow
                key={item.id}
                item={item}
                accent={meta.accent}
                editMode={editMode}
                onToggle={() => onToggle(item.id)}
                onDelete={() => onDelete(item.id)}
                onUpdate={(fields) => onUpdate(item.id, fields)}
              />
            ))}
          </AnimatePresence>
        </ul>
      ) : (
        <motion.p
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
          className="text-center text-[14px] font-semibold text-primary-text py-8"
        >
          All done here — nothing left to pick up.
        </motion.p>
      )}

      {checked.length > 0 && (
        <div>
          <button
            onClick={() => setShowChecked((v) => !v)}
            aria-expanded={showChecked}
            className="flex items-center gap-1.5 h-9 px-1 text-[12.5px] font-bold uppercase tracking-wide text-fg-subtle"
          >
            <motion.span
              animate={{ rotate: showChecked ? 90 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 34 }}
              className="inline-flex"
            >
              <ChevronIcon className="w-3.5 h-3.5" />
            </motion.span>
            <span className="tnum">Done · {checked.length}</span>
          </button>
          <AnimatePresence initial={false}>
            {showChecked && (
              <motion.ul
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
                className="flex flex-col gap-2 overflow-hidden pt-1"
              >
                {checked.map((item) => (
                  <ItemRow
                    key={item.id}
                    item={item}
                    accent={meta.accent}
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
