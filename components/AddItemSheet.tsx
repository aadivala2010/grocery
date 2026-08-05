"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CloseIcon, PlusIcon } from "@/components/icons";
import { guessIcon } from "@/lib/guessIcon.mjs";
import type { CATEGORIES } from "@/lib/types";

type Meta = (typeof CATEGORIES)[number];

/* 31 icons + the "none" tile = four full rows of eight, no orphan */
const EMOJIS = [
  "🥕", "🍎", "🍌", "🥦", "🥬", "🍅", "🧅", "🥔",
  "🍋", "🫐", "🥑", "🧀", "🥛", "🥚", "🍞", "🍚",
  "🍗", "🥩", "🐟", "🥫", "🍯", "🧂", "🫒", "🍫",
  "🧃", "☕", "🧊", "🍕", "🧻", "🧴", "🧼",
];

export default function AddItemSheet({
  open,
  meta,
  onClose,
  onAdd,
}: {
  open: boolean;
  meta: Meta;
  onClose: () => void;
  onAdd: (item: { name: string; quantity: string | null; notes: string | null; icon: string | null }) => void;
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [icon, setIcon] = useState<string | null>(null);
  const [iconTouched, setIconTouched] = useState(false);

  // Reset once the exit animation has finished, so fields don't blank mid-flight
  useEffect(() => {
    if (open) return;
    const t = setTimeout(() => {
      setName("");
      setQuantity("");
      setNotes("");
      setIcon(null);
      setIconTouched(false);
    }, 250);
    return () => clearTimeout(t);
  }, [open]);

  // Escape closes the sheet from anywhere, including the emoji grid
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const effectiveIcon = iconTouched ? icon : icon ?? guessIcon(name);
  const valid = name.trim().length > 0;

  const submit = () => {
    if (!valid) return;
    navigator.vibrate?.(10);
    onAdd({
      name: name.trim(),
      quantity: quantity.trim() || null,
      notes: notes.trim() || null,
      icon: effectiveIcon,
    });
    onClose();
  };

  const label = "block text-[12px] font-bold uppercase tracking-wide text-fg-subtle mb-1.5";
  const field =
    "w-full h-12 rounded-xl bg-surface-2 border border-border px-3.5 text-[16px] outline-none " +
    "placeholder:text-fg-subtle focus:border-primary transition-colors";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.18 } }}
            onClick={onClose}
            aria-hidden
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-item-title"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%", transition: { type: "spring", stiffness: 500, damping: 45 } }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag="y"
            dragDirectionLock
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120 || info.velocity.y > 600) onClose();
            }}
            className="fixed bottom-0 left-0 right-0 z-50 max-w-lg mx-auto max-h-[92dvh] overflow-y-auto
              rounded-t-3xl bg-surface border-t border-x border-border shadow-lg px-5 pt-2.5 pb-safe"
          >
            <div className="w-10 h-1 rounded-full bg-border-strong mx-auto mb-4" aria-hidden />

            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 id="add-item-title" className="text-[19px] font-extrabold tracking-tight">
                  Add item
                </h2>
                <p className="text-[13px] text-fg-muted mt-0.5 flex items-center gap-1.5">
                  <span style={{ color: `rgb(var(${meta.accent}))` }} className="inline-flex">
                    <meta.Icon className="w-4 h-4" />
                  </span>
                  Going into {meta.label}
                </p>
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="w-11 h-11 -mr-2 grid place-items-center rounded-xl text-fg-muted active:scale-90 transition-transform"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-3">
              <label htmlFor="item-name" className={label}>
                Item name
              </label>
              <input
                id="item-name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Oat milk"
                enterKeyHint="done"
                autoComplete="off"
                autoCapitalize="words"
                className={`${field} font-semibold`}
              />
            </div>

            <div className="flex gap-2.5 mb-4">
              <div className="w-[104px] shrink-0">
                <label htmlFor="item-qty" className={label}>
                  Qty
                </label>
                <input
                  id="item-qty"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="2L"
                  autoComplete="off"
                  className={`${field} tnum`}
                />
              </div>
              <div className="flex-1 min-w-0">
                <label htmlFor="item-notes" className={label}>
                  Notes
                </label>
                <input
                  id="item-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && submit()}
                  placeholder="The barista one"
                  autoComplete="off"
                  className={field}
                />
              </div>
            </div>

            <fieldset className="mb-5">
              <legend className={label}>
                Icon{!iconTouched && effectiveIcon ? " · picked for you" : " · optional"}
              </legend>
              <div className="grid grid-cols-8 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setIcon(null);
                    setIconTouched(true);
                  }}
                  aria-pressed={effectiveIcon === null}
                  aria-label="No icon"
                  className={`aspect-square rounded-xl grid place-items-center border-2 transition-colors
                    ${effectiveIcon === null ? "border-primary bg-primary/10" : "border-transparent bg-surface-2"}`}
                >
                  <CloseIcon className="w-4 h-4 text-fg-subtle" />
                </button>
                {EMOJIS.map((e) => {
                  const selected = effectiveIcon === e;
                  return (
                    <button
                      key={e}
                      type="button"
                      onClick={() => {
                        setIcon(e);
                        setIconTouched(true);
                      }}
                      aria-pressed={selected}
                      aria-label={`Icon ${e}`}
                      className={`aspect-square rounded-xl grid place-items-center text-[19px] border-2
                        transition-[background-color,border-color,transform] active:scale-90
                        ${selected ? "border-primary bg-primary/10" : "border-transparent bg-surface-2"}`}
                    >
                      {e}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <button
              onClick={submit}
              disabled={!valid}
              className="w-full h-[52px] rounded-2xl inline-flex items-center justify-center gap-2
                text-[16px] font-bold text-primary-fg shadow-md
                disabled:opacity-40 disabled:shadow-none enabled:active:scale-[0.98] transition-transform"
              style={{ background: "rgb(var(--primary))" }}
            >
              <PlusIcon className="w-[18px] h-[18px]" />
              Add to {meta.label}
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
