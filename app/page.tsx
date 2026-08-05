"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, isCategory, type Category, type GroceryItem } from "@/lib/types";
import TabBar from "@/components/TabBar";
import CategoryList from "@/components/CategoryList";
import AddItemSheet from "@/components/AddItemSheet";
import Toast, { type ToastState } from "@/components/Toast";
import { PlusIcon, PencilIcon, CheckIcon } from "@/components/icons";

export default function Home() {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<Category>("pantry");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const prevIndex = useRef(0);

  useEffect(() => {
    supabase
      .from("grocery_items")
      .select("*")
      .order("created_at", { ascending: true })
      .then(({ data, error }) => {
        if (error) setToast({ message: "Couldn't load your list — check your connection." });
        if (data) setItems(data as GroceryItem[]);
        setLoading(false);
      });

    const channel = supabase
      .channel("grocery_items_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "grocery_items" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const row = payload.new as GroceryItem;
            setItems((prev) => (prev.some((i) => i.id === row.id) ? prev : [...prev, row]));
          } else if (payload.eventType === "UPDATE") {
            const row = payload.new as GroceryItem;
            setItems((prev) => prev.map((i) => (i.id === row.id ? row : i)));
          } else if (payload.eventType === "DELETE") {
            const row = payload.old as { id: string };
            setItems((prev) => prev.filter((i) => i.id !== row.id));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Deep link the active tab so it survives reload, sharing and the back button
  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.slice(1);
      if (isCategory(hash)) setActive(hash);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const selectCategory = useCallback((c: Category) => {
    setActive(c);
    if (window.location.hash.slice(1) !== c) window.location.hash = c;
  }, []);

  const activeIndex = CATEGORIES.findIndex((c) => c.key === active);
  const meta = CATEGORIES[activeIndex];
  const direction = activeIndex >= prevIndex.current ? 1 : -1;
  useEffect(() => {
    prevIndex.current = activeIndex;
  }, [activeIndex]);

  // Sort here rather than on insert: locally-appended rows (add, undo, realtime
  // echo from another phone) otherwise pile up at the end in the wrong order.
  const inCategory = items
    .filter((i) => i.category === active)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
  const doneCount = inCategory.filter((i) => i.checked).length;
  const counts = Object.fromEntries(
    CATEGORIES.map((c) => [c.key, items.filter((i) => i.category === c.key && !i.checked).length])
  ) as Record<Category, number>;

  const addItem = async (fields: {
    name: string;
    quantity: string | null;
    notes: string | null;
    icon: string | null;
  }) => {
    const { data, error } = await supabase
      .from("grocery_items")
      .insert({ ...fields, category: active })
      .select()
      .single();
    if (error) {
      setToast({ message: `Couldn't add "${fields.name}". Try again.` });
      return;
    }
    const row = data as GroceryItem;
    setItems((prev) => (prev.some((i) => i.id === row.id) ? prev : [...prev, row]));
  };

  const toggleItem = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, checked: !item.checked } : i)));
    const { error } = await supabase.from("grocery_items").update({ checked: !item.checked }).eq("id", id);
    if (error) {
      setItems((prev) => prev.map((i) => (i.id === id ? item : i)));
      setToast({ message: "That didn't save — you're probably offline." });
    }
  };

  const deleteItem = async (id: string) => {
    const removed = items.find((i) => i.id === id);
    if (!removed) return;
    setItems((prev) => prev.filter((i) => i.id !== id));
    const { error } = await supabase.from("grocery_items").delete().eq("id", id);
    if (error) {
      setItems((prev) => (prev.some((i) => i.id === id) ? prev : [...prev, removed]));
      setToast({ message: "Couldn't delete that item." });
      return;
    }
    setToast({
      message: `Deleted "${removed.name}"`,
      onUndo: async () => {
        setItems((prev) => (prev.some((i) => i.id === id) ? prev : [...prev, removed]));
        const { error: undoError } = await supabase.from("grocery_items").insert(removed);
        if (undoError) {
          setItems((prev) => prev.filter((i) => i.id !== id));
          setToast({ message: "Couldn't bring that back." });
        }
      },
    });
  };

  const updateItem = async (
    id: string,
    fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>
  ) => {
    const prevItem = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...fields } : i)));
    const { error } = await supabase.from("grocery_items").update(fields).eq("id", id);
    if (error && prevItem) {
      setItems((prev) => prev.map((i) => (i.id === id ? prevItem : i)));
      setToast({ message: "Those changes didn't save." });
    }
  };

  const dismissToast = useCallback(() => setToast(null), []);

  return (
    <div className="max-w-lg mx-auto min-h-dvh flex flex-col">
      <header
        className="sticky top-0 z-30 px-4 pt-safe pb-3
          bg-canvas/80 backdrop-blur-xl border-b border-border/70"
      >
        <div className="flex items-center gap-3 mb-3.5">
          <Progress done={doneCount} total={inCategory.length} accent={meta.accent} />
          <div className="flex-1 min-w-0">
            <h1 className="text-[22px] font-extrabold tracking-tight leading-none">Groceries</h1>
            <p className="text-[13px] text-fg-muted mt-1 tnum">
              {inCategory.length === 0
                ? "Nothing in this list"
                : doneCount === inCategory.length
                ? `All ${inCategory.length} sorted`
                : `${inCategory.length - doneCount} of ${inCategory.length} to go`}
            </p>
          </div>
          <button
            onClick={() => setEditMode((v) => !v)}
            aria-pressed={editMode}
            className={`shrink-0 h-10 pl-3 pr-3.5 rounded-xl inline-flex items-center gap-1.5 text-[14px] font-bold
              border transition-colors active:scale-95 [transition-duration:150ms]
              ${editMode ? "bg-fg text-canvas border-transparent" : "border-border text-fg-muted bg-surface"}`}
          >
            {editMode ? <CheckIcon className="w-4 h-4" /> : <PencilIcon className="w-4 h-4" />}
            {editMode ? "Done" : "Edit"}
          </button>
        </div>
        <TabBar active={active} onChange={selectCategory} counts={counts} />
      </header>

      <main className="flex-1 px-4 pt-4 pb-32 overflow-x-hidden">
        {/* Keyed remount gives each tab a directional enter animation. Deliberately
            not wrapped in AnimatePresence: a fast second tap during the exit could
            leave the pane rendering nothing at all. */}
        <motion.div
          key={active}
          initial={{ opacity: 0, x: direction * 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 38 }}
        >
          <CategoryList
            items={inCategory}
            meta={meta}
            loading={loading}
            editMode={editMode}
            onToggle={toggleItem}
            onDelete={deleteItem}
            onUpdate={updateItem}
            onAdd={() => setSheetOpen(true)}
          />
        </motion.div>
      </main>

      {/* Pinned to the content column, not the viewport, so it stays thumb-reachable on any width */}
      <div
        className="fixed inset-x-0 z-30 max-w-lg mx-auto px-5 flex justify-end pointer-events-none"
        style={{ bottom: "calc(env(safe-area-inset-bottom) + 1.25rem)" }}
      >
        <button
          onClick={() => setSheetOpen(true)}
          aria-label={`Add item to ${meta.label}`}
          className="pointer-events-auto w-[60px] h-[60px] rounded-2xl
            grid place-items-center text-primary-fg shadow-lg
            active:scale-90 transition-transform duration-150"
          style={{ background: "rgb(var(--primary))" }}
        >
          <PlusIcon className="w-7 h-7" strokeWidth={2.25} />
        </button>
      </div>

      <Toast toast={toast} onDismiss={dismissToast} />

      <AddItemSheet
        open={sheetOpen}
        meta={meta}
        onClose={() => setSheetOpen(false)}
        onAdd={addItem}
      />
    </div>
  );
}

/** Ring showing how much of the current list is ticked off. */
function Progress({ done, total, accent }: { done: number; total: number; accent: string }) {
  const r = 17;
  const c = 2 * Math.PI * r;
  const pct = total === 0 ? 0 : done / total;
  return (
    <div
      className="relative shrink-0 w-11 h-11 grid place-items-center"
      role="img"
      aria-label={`${done} of ${total} items done`}
    >
      <svg viewBox="0 0 44 44" className="w-11 h-11 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" strokeWidth="4" className="stroke-border" />
        <motion.circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          stroke={`rgb(var(${accent}))`}
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ type: "spring", stiffness: 220, damping: 30 }}
        />
      </svg>
      <span className="absolute tnum text-[11px] font-extrabold" style={{ color: `rgb(var(${accent}))` }}>
        {total === 0 ? "–" : Math.round(pct * 100)}
      </span>
    </div>
  );
}
