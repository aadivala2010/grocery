"use client";

import { useState } from "react";
import { motion, useMotionValue, AnimatePresence } from "framer-motion";
import type { GroceryItem } from "@/lib/types";

const DELETE_WIDTH = 76;

export default function ItemRow({
  item,
  editMode,
  onToggle,
  onDelete,
  onUpdate,
}: {
  item: GroceryItem;
  editMode: boolean;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>) => void;
}) {
  const x = useMotionValue(0);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity ?? "");
  const [notes, setNotes] = useState(item.notes ?? "");

  const save = () => {
    setEditing(false);
    const trimmed = name.trim();
    if (!trimmed) {
      setName(item.name);
      return;
    }
    onUpdate({
      name: trimmed,
      quantity: quantity.trim() || null,
      notes: notes.trim() || null,
    });
  };

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 35 }}
      className="relative overflow-hidden rounded-2xl"
    >
      <div className="absolute inset-y-0 right-0 flex items-stretch">
        <button
          onClick={() => {
            onDelete();
          }}
          className="w-[76px] bg-red-500 text-white text-sm font-medium active:bg-red-600"
          style={{ display: open ? "block" : "none" }}
        >
          Delete
        </button>
      </div>

      <motion.div
        drag={editMode ? false : "x"}
        style={{ x }}
        dragConstraints={{ left: -DELETE_WIDTH, right: 0 }}
        dragElastic={0.05}
        onDragEnd={(_, info) => {
          if (info.offset.x < -40) {
            x.set(-DELETE_WIDTH);
            setOpen(true);
          } else {
            x.set(0);
            setOpen(false);
          }
        }}
        className="relative flex items-center gap-3 bg-white/70 dark:bg-white/5 backdrop-blur-xl px-3 py-3 rounded-2xl border border-black/[0.06] dark:border-white/10"
        onClick={() => {
          if (open) {
            x.set(0);
            setOpen(false);
          }
        }}
      >
        {editMode && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            className="shrink-0 w-6 h-6 rounded-full bg-red-500 text-white text-xs flex items-center justify-center"
            aria-label="Delete item"
          >
            −
          </button>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            if (!open) onToggle();
          }}
          className="shrink-0 w-6 h-6 rounded-full border-2 border-black/20 dark:border-white/30 flex items-center justify-center"
          aria-label="Toggle checked"
        >
          <AnimatePresence>
            {item.checked && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="w-full h-full rounded-full bg-black dark:bg-white flex items-center justify-center"
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 stroke-white dark:stroke-black" fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
        </button>

        <div
          className="flex-1 min-w-0"
          onClick={(e) => {
            e.stopPropagation();
            if (!open && !editMode) setEditing(true);
          }}
        >
          {editing ? (
            <div className="flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
              <input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onBlur={save}
                onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                className="bg-transparent border-b border-black/20 dark:border-white/20 text-[15px] outline-none pb-0.5"
              />
              <div className="flex gap-2">
                <input
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  onBlur={save}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  placeholder="Qty"
                  className="w-16 bg-transparent border-b border-black/10 dark:border-white/10 text-xs text-black/50 dark:text-white/50 outline-none"
                />
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onBlur={save}
                  onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
                  placeholder="Notes"
                  className="flex-1 bg-transparent border-b border-black/10 dark:border-white/10 text-xs text-black/50 dark:text-white/50 outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className={`text-[15px] leading-tight truncate transition-colors ${item.checked ? "line-through text-black/35 dark:text-white/35" : "text-black dark:text-white"}`}>
                {item.icon ? `${item.icon} ` : ""}
                {item.name}
              </div>
              {item.notes && (
                <div className={`text-xs truncate ${item.checked ? "text-black/25 dark:text-white/25" : "text-black/45 dark:text-white/45"}`}>
                  {item.notes}
                </div>
              )}
            </div>
          )}
        </div>

        {item.quantity && !editing && (
          <div className={`shrink-0 text-xs font-medium ${item.checked ? "text-black/25 dark:text-white/25" : "text-black/50 dark:text-white/50"}`}>
            {item.quantity}
          </div>
        )}
      </motion.div>
    </motion.li>
  );
}
