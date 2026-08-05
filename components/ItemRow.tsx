"use client";

import { useState } from "react";
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion";
import { CheckIcon, TrashIcon } from "@/components/icons";
import type { GroceryItem } from "@/lib/types";

const REVEAL = 88;
const spring = { type: "spring" as const, stiffness: 480, damping: 38 };

const tap = () => navigator.vibrate?.(8);

export default function ItemRow({
  item,
  editMode,
  accent,
  onToggle,
  onDelete,
  onUpdate,
}: {
  item: GroceryItem;
  editMode: boolean;
  accent: string;
  onToggle: () => void;
  onDelete: () => void;
  onUpdate: (fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>) => void;
}) {
  const x = useMotionValue(0);
  const revealProgress = useTransform(x, [-REVEAL, -REVEAL / 3, 0], [1, 0.4, 0]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: item.name,
    quantity: item.quantity ?? "",
    notes: item.notes ?? "",
  });

  const close = () => {
    x.set(0);
    setOpen(false);
  };

  const beginEdit = () => {
    setDraft({ name: item.name, quantity: item.quantity ?? "", notes: item.notes ?? "" });
    setEditing(true);
  };

  const commit = () => {
    setEditing(false);
    const name = draft.name.trim();
    if (!name) return; // empty name is never a valid save — silently keep the original
    if (
      name === item.name &&
      (draft.quantity.trim() || null) === item.quantity &&
      (draft.notes.trim() || null) === item.notes
    ) {
      return; // nothing changed, skip the round-trip
    }
    onUpdate({
      name,
      quantity: draft.quantity.trim() || null,
      notes: draft.notes.trim() || null,
    });
  };

  const field =
    "w-full bg-surface-2 rounded-lg px-2.5 h-9 outline-none border border-border " +
    "focus:border-primary placeholder:text-fg-subtle transition-colors";

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
      transition={spring}
      className="relative rounded-2xl"
    >
      {/* Swipe-to-delete affordance, tracked live under the row */}
      <div className="absolute inset-0 rounded-2xl bg-danger flex items-center justify-end pr-6 overflow-hidden">
        <motion.span style={{ opacity: revealProgress, scale: revealProgress }}>
          <TrashIcon className="w-5 h-5 text-white" />
        </motion.span>
      </div>

      <motion.div
        drag={editMode || editing ? false : "x"}
        style={{ x }}
        dragDirectionLock
        dragConstraints={{ left: -REVEAL, right: 0 }}
        dragElastic={{ left: 0.08, right: 0 }}
        onDragEnd={(_, info) => {
          if (info.offset.x < -REVEAL / 2 || info.velocity.x < -500) {
            x.set(-REVEAL);
            setOpen(true);
            tap();
          } else close();
        }}
        transition={spring}
        className="relative flex items-center gap-3 bg-surface border border-border rounded-2xl px-3 py-2.5 shadow-sm"
      >
        {editMode ? (
          <button
            onClick={onDelete}
            aria-label={`Delete ${item.name}`}
            className="shrink-0 -my-2.5 -ml-1 w-11 h-11 flex items-center justify-center rounded-xl
              text-danger active:scale-90 transition-transform"
          >
            <TrashIcon className="w-[18px] h-[18px]" />
          </button>
        ) : (
          <button
            onClick={() => {
              if (open) return close();
              tap();
              onToggle();
            }}
            role="checkbox"
            aria-checked={item.checked}
            aria-label={item.name}
            className="shrink-0 -my-2.5 -ml-1 w-11 h-11 flex items-center justify-center rounded-xl
              active:scale-90 transition-transform"
          >
            <span
              className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center
                transition-colors duration-200 ${item.checked ? "border-transparent" : "border-border-strong"}`}
              style={item.checked ? { background: `rgb(var(${accent}))` } : undefined}
            >
              <AnimatePresence initial={false}>
                {item.checked && (
                  <motion.span
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 700, damping: 26 }}
                    className="text-surface"
                  >
                    <CheckIcon className="w-3.5 h-3.5" />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </button>
        )}

        {item.icon && !editing && (
          <span
            aria-hidden
            className={`shrink-0 w-9 h-9 rounded-xl grid place-items-center text-[19px] leading-none
              transition-opacity ${item.checked ? "opacity-40" : ""}`}
            style={{ background: `rgb(var(${accent}) / 0.12)` }}
          >
            {item.icon}
          </span>
        )}

        <div className="flex-1 min-w-0">
          {editing ? (
            <div
              className="flex flex-col gap-1.5 py-0.5 text-[15px]"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) commit();
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") (e.target as HTMLElement).blur();
                if (e.key === "Escape") setEditing(false);
              }}
            >
              <input
                autoFocus
                value={draft.name}
                onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                aria-label="Item name"
                className={`${field} font-semibold`}
              />
              <div className="flex gap-1.5">
                <input
                  value={draft.quantity}
                  onChange={(e) => setDraft((d) => ({ ...d, quantity: e.target.value }))}
                  placeholder="Qty"
                  aria-label="Quantity"
                  className={`${field} w-20 shrink-0 text-[13px] tnum`}
                />
                <input
                  value={draft.notes}
                  onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
                  placeholder="Notes"
                  aria-label="Notes"
                  className={`${field} text-[13px]`}
                />
              </div>
            </div>
          ) : (
            <button
              onClick={() => (open ? close() : beginEdit())}
              disabled={editMode}
              className="w-full text-left py-1 disabled:cursor-default"
              aria-label={`Edit ${item.name}`}
            >
              <span
                className={`block text-[15px] font-semibold leading-snug truncate transition-colors duration-200
                  ${item.checked ? "line-through text-fg-subtle" : "text-fg"}`}
              >
                {item.name}
              </span>
              {item.notes && (
                <span
                  className={`block text-[12.5px] leading-snug truncate mt-0.5
                    ${item.checked ? "text-fg-subtle" : "text-fg-muted"}`}
                >
                  {item.notes}
                </span>
              )}
            </button>
          )}
        </div>

        {item.quantity && !editing && (
          <span
            className={`tnum shrink-0 text-[12px] font-bold px-2 py-1 rounded-lg border border-border
              ${item.checked ? "text-fg-subtle" : "text-fg-muted"}`}
          >
            {item.quantity}
          </span>
        )}

      </motion.div>

      {/* Full-size hit target for the revealed delete action */}
      {open && (
        <button
          onClick={onDelete}
          aria-label={`Delete ${item.name}`}
          className="absolute inset-y-0 right-0 w-[88px] rounded-r-2xl"
        />
      )}
    </motion.li>
  );
}
