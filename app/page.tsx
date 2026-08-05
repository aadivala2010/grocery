"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, type Category, type GroceryItem } from "@/lib/types";
import TabBar from "@/components/TabBar";
import CategoryList from "@/components/CategoryList";
import AddItemSheet from "@/components/AddItemSheet";

export default function Home() {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [active, setActive] = useState<Category>("pantry");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    supabase
      .from("grocery_items")
      .select("*")
      .order("created_at", { ascending: true })
      .then(({ data }) => {
        if (data) setItems(data as GroceryItem[]);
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

  const activeIndex = CATEGORIES.findIndex((c) => c.key === active);

  const addItem = async (fields: { name: string; quantity: string | null; notes: string | null; icon: string | null }) => {
    const { data, error } = await supabase
      .from("grocery_items")
      .insert({ ...fields, category: active })
      .select()
      .single();
    if (error) {
      console.error("addItem failed:", error);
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
      console.error("toggleItem failed:", error);
      setItems((prev) => prev.map((i) => (i.id === id ? item : i)));
    }
  };

  const deleteItem = async (id: string) => {
    const removed = items.find((i) => i.id === id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    const { error } = await supabase.from("grocery_items").delete().eq("id", id);
    if (error && removed) {
      console.error("deleteItem failed:", error);
      setItems((prev) => (prev.some((i) => i.id === id) ? prev : [...prev, removed]));
    }
  };

  const updateItem = async (id: string, fields: Partial<Pick<GroceryItem, "name" | "quantity" | "notes">>) => {
    const prevItem = items.find((i) => i.id === id);
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...fields } : i)));
    const { error } = await supabase.from("grocery_items").update(fields).eq("id", id);
    if (error && prevItem) {
      console.error("updateItem failed:", error);
      setItems((prev) => prev.map((i) => (i.id === id ? prevItem : i)));
    }
  };

  return (
    <div className="max-w-lg mx-auto min-h-dvh flex flex-col">
      <div className="sticky top-0 z-30 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3 bg-white/60 dark:bg-black/50 backdrop-blur-xl border-b border-black/[0.04] dark:border-white/10">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-2xl font-semibold tracking-tight">Groceries</h1>
          <button
            onClick={() => setEditMode((v) => !v)}
            className="text-sm font-medium text-black/50 dark:text-white/50 px-2 py-1"
          >
            {editMode ? "Done" : "Edit"}
          </button>
        </div>
        <TabBar active={active} onChange={setActive} />
      </div>

      <motion.div
        key={active}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.15}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60 && activeIndex < CATEGORIES.length - 1) {
            setActive(CATEGORIES[activeIndex + 1].key);
          } else if (info.offset.x > 60 && activeIndex > 0) {
            setActive(CATEGORIES[activeIndex - 1].key);
          }
        }}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 40 }}
        className="flex-1 px-4 py-4"
      >
        <CategoryList
          items={items.filter((i) => i.category === active)}
          editMode={editMode}
          onToggle={toggleItem}
          onDelete={deleteItem}
          onUpdate={updateItem}
        />
      </motion.div>

      <button
        onClick={() => setSheetOpen(true)}
        className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] right-6 z-30 w-14 h-14 rounded-full bg-black/90 dark:bg-white/90 text-white dark:text-black shadow-lg backdrop-blur-xl border border-white/10 flex items-center justify-center text-2xl font-light active:scale-95 transition-transform"
        aria-label="Add item"
      >
        +
      </button>

      <AddItemSheet open={sheetOpen} onClose={() => setSheetOpen(false)} onAdd={addItem} />
    </div>
  );
}
