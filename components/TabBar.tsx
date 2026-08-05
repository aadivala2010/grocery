"use client";

import { motion } from "framer-motion";
import { CATEGORIES, type Category } from "@/lib/types";

export default function TabBar({
  active,
  onChange,
}: {
  active: Category;
  onChange: (c: Category) => void;
}) {
  return (
    <div className="flex gap-1 p-1 rounded-2xl bg-black/[0.06] dark:bg-white/10 backdrop-blur-xl overflow-x-auto no-scrollbar">
      {CATEGORIES.map((c) => (
        <button
          key={c.key}
          onClick={() => onChange(c.key)}
          className="relative flex-1 min-w-[84px] px-2 py-1.5 text-[13px] font-medium rounded-xl whitespace-nowrap"
        >
          {active === c.key && (
            <motion.div
              layoutId="tab-pill"
              className="absolute inset-0 rounded-xl bg-white dark:bg-white/20 shadow-sm"
              transition={{ type: "spring", stiffness: 500, damping: 40 }}
            />
          )}
          <span className={`relative z-10 ${active === c.key ? "text-black dark:text-white" : "text-black/50 dark:text-white/50"}`}>
            {c.label}
          </span>
        </button>
      ))}
    </div>
  );
}
