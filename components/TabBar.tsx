"use client";

import { motion } from "framer-motion";
import { CATEGORIES, type Category } from "@/lib/types";

export default function TabBar({
  active,
  onChange,
  counts,
}: {
  active: Category;
  onChange: (c: Category) => void;
  /** Outstanding (unchecked) items per category */
  counts: Record<Category, number>;
}) {
  return (
    <div
      role="tablist"
      aria-label="Storage areas"
      className="flex gap-1 p-1 rounded-2xl bg-surface-2/80 border border-border/70 overflow-x-auto no-scrollbar"
    >
      {CATEGORIES.map(({ key, label, short, Icon, accent }) => {
        const selected = active === key;
        const count = counts[key] ?? 0;
        return (
          <button
            key={key}
            role="tab"
            aria-selected={selected}
            aria-label={`${label}, ${count} item${count === 1 ? "" : "s"} left`}
            onClick={() => onChange(key)}
            style={selected ? { color: `rgb(var(${accent}))` } : undefined}
            className={`relative flex-1 min-w-[86px] h-11 px-2 rounded-xl whitespace-nowrap
              transition-transform duration-150 active:scale-[0.97] ${selected ? "" : "text-fg-muted"}`}
          >
            {selected && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-xl bg-surface shadow-sm border border-border/60"
                transition={{ type: "spring", stiffness: 520, damping: 42 }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-1.5">
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span className="text-[13px] font-semibold tracking-tight">{short}</span>
              {count > 0 && (
                <span
                  className="tnum text-[11px] font-bold leading-none px-1.5 py-[3px] rounded-full"
                  style={
                    selected
                      ? { color: `rgb(var(${accent}))`, background: `rgb(var(${accent}) / 0.14)` }
                      : { background: "rgb(var(--fg) / 0.07)" }
                  }
                >
                  {count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
