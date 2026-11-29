"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { getSpinChances, SPIN_THRESHOLD } from "../data/cookies";

interface OrderSummaryProps {
  total: number;
  itemCount: number;
  hideSpin?: boolean;
  /** Inline variant for the always-visible checkout bar. */
  compact?: boolean;
}

export default function OrderSummary({ total, itemCount, hideSpin = false, compact = false }: OrderSummaryProps) {
  const reduce = useReducedMotion();
  const formattedTotal = total.toLocaleString("id-ID");
  const spins = getSpinChances(total);

  if (compact) {
    return (
      <div className="flex min-w-0 flex-col">
        <span className="text-[11px] uppercase tracking-[0.18em] text-[#A7A18A]">
          {itemCount} item{itemCount !== 1 ? "s" : ""}
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={total}
            initial={reduce ? false : { y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: -12, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="font-display text-xl tabular-nums text-[#4B3528]"
          >
            Rp {formattedTotal}
          </motion.span>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="w-full rounded-[1.75rem] bg-[#4B3528] p-5 text-[#F5EFE5] sm:min-w-[280px] sm:p-6">
      <h2 className="font-display mb-4 text-xl">Ringkasan Pesanan</h2>
      <div className="space-y-3">
        <div className="flex justify-between items-center text-sm">
          <span className="text-[#F5EFE5]/75">Item</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={itemCount}
              initial={reduce ? false : { y: -10, opacity: 0, scale: 0.85 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { y: 10, opacity: 0, scale: 0.85 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              className="font-medium tabular-nums"
            >
              {itemCount}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="flex justify-between items-center border-t border-[#F5EFE5]/20 pt-3">
          <span className="text-base font-semibold sm:text-lg">Total</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={total}
              initial={reduce ? false : { y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduce ? undefined : { y: -12, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="font-display text-xl tabular-nums text-[#D8C3A5] sm:text-2xl"
            >
              Rp {formattedTotal}
            </motion.span>
          </AnimatePresence>
        </div>
        {!hideSpin && (
          <p className="text-xs text-[#F5EFE5]/60">
            {spins >= 1
              ? `${spins} spin${spins !== 1 ? "s" : ""} after order!`
              : `Add Rp ${(SPIN_THRESHOLD - (total % SPIN_THRESHOLD)).toLocaleString("id-ID")} more for 1 spin`}
          </p>
        )}
      </div>
    </div>
  );
}
