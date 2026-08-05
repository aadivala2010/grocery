"use client";

import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UndoIcon } from "@/components/icons";

export type ToastState = { message: string; onUndo?: () => void } | null;

export default function Toast({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onDismiss, 5000);
    return () => clearTimeout(t);
  }, [toast, onDismiss]);

  return (
    <div
      aria-live="polite"
      className="fixed left-0 right-0 z-40 flex justify-center px-4 pointer-events-none"
      style={{ bottom: "calc(env(safe-area-inset-bottom) + 5.75rem)" }}
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="pointer-events-auto flex items-center gap-3 max-w-[min(28rem,100%)]
              rounded-2xl bg-fg text-canvas shadow-lg pl-4 pr-1.5 py-1.5"
          >
            <span className="text-[14px] font-medium truncate py-2">{toast.message}</span>
            {toast.onUndo && (
              <button
                onClick={() => {
                  toast.onUndo?.();
                  onDismiss();
                }}
                className="shrink-0 h-9 px-3 rounded-xl inline-flex items-center gap-1.5
                  text-[14px] font-bold bg-canvas/15 active:scale-95 transition-transform"
              >
                <UndoIcon className="w-4 h-4" />
                Undo
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
