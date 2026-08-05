"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const EMOJIS = [
  "🥕", "🍎", "🍌", "🥦", "🧀", "🥛", "🍞", "🥚",
  "🍗", "🥩", "🐟", "🍅", "🧅", "🥔", "🍚", "🥫",
  "🧃", "☕", "🧻", "🧴", "🧼", "🍕", "🍫", "🧊",
];

export default function AddItemSheet({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (item: { name: string; quantity: string | null; notes: string | null; icon: string | null }) => void;
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");
  const [icon, setIcon] = useState<string | null>(null);

  const reset = () => {
    setName("");
    setQuantity("");
    setNotes("");
    setIcon(null);
  };

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ name: trimmed, quantity: quantity.trim() || null, notes: notes.trim() || null, icon });
    reset();
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 z-40"
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 400, damping: 40 }}
            className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl bg-white/90 dark:bg-neutral-900/90 backdrop-blur-2xl border-t border-black/[0.06] dark:border-white/10 p-5 pb-8 max-w-lg mx-auto"
          >
            <div className="w-10 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-4">Add Item</h2>

            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="Item name"
              className="w-full rounded-xl bg-black/[0.04] dark:bg-white/10 px-4 py-3 text-[15px] outline-none mb-2"
            />
            <div className="flex gap-2 mb-2">
              <input
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="Quantity (optional)"
                className="w-1/3 rounded-xl bg-black/[0.04] dark:bg-white/10 px-4 py-3 text-[15px] outline-none"
              />
              <input
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="flex-1 rounded-xl bg-black/[0.04] dark:bg-white/10 px-4 py-3 text-[15px] outline-none"
              />
            </div>

            <div className="grid grid-cols-8 gap-1.5 my-3">
              <button
                onClick={() => setIcon(null)}
                className={`aspect-square rounded-lg flex items-center justify-center text-xs border ${icon === null ? "border-black dark:border-white" : "border-transparent"} bg-black/[0.04] dark:bg-white/10`}
              >
                None
              </button>
              {EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setIcon(e)}
                  className={`aspect-square rounded-lg flex items-center justify-center text-lg border ${icon === e ? "border-black dark:border-white" : "border-transparent"} bg-black/[0.04] dark:bg-white/10`}
                >
                  {e}
                </button>
              ))}
            </div>

            <button
              onClick={submit}
              disabled={!name.trim()}
              className="w-full mt-2 rounded-xl bg-black dark:bg-white text-white dark:text-black py-3 font-medium disabled:opacity-30"
            >
              Add
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
