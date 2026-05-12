"use client";

// A floating doodle question board. Wrap any question UI in this card.
// The enter/exit animation is handled here — parent just swaps children
// inside <AnimatePresence mode="wait">.

import { motion } from "framer-motion";
import type { ReactNode } from "react";

type QuestionCardProps = {
  // A stable key so AnimatePresence knows when the card changed.
  cardKey: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
};

export default function QuestionCard({
  cardKey,
  title,
  subtitle,
  children,
}: QuestionCardProps) {
  return (
    <motion.div
      key={cardKey}
      // Slide-in from the right with a little bounce.
      initial={{ x: 80, y: 20, opacity: 0, rotate: 4 }}
      animate={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
      // On exit: fly away upward with slight rotation.
      exit={{ y: -240, opacity: 0, rotate: -8, transition: { duration: 0.5 } }}
      transition={{ type: "spring", stiffness: 220, damping: 18 }}
      className="w-full max-w-md bg-white border-2 border-black rounded-3xl p-6 sm:p-8 shadow-doodle"
    >
      <h2 className="font-doodle text-2xl sm:text-3xl text-black leading-snug">
        {title}
      </h2>
      {subtitle && (
        <p className="font-doodle text-base text-black/70 mt-1">{subtitle}</p>
      )}
      <div className="mt-5">{children}</div>
    </motion.div>
  );
}
