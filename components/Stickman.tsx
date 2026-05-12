"use client";

// A simple doodle stickman, drawn in pure SVG so it scales nicely
// and looks hand-drawn at any size. Black line on white only.

import { motion } from "framer-motion";

type StickmanProps = {
  username: string;
  // Whether this stickman is "new" (just popped in). Used for the entrance.
  isNew?: boolean;
  // Tiny per-instance variations so the crowd feels organic.
  scale?: number;
  rotate?: number;
};

export default function Stickman({
  username,
  isNew = false,
  scale = 1,
  rotate = 0,
}: StickmanProps) {
  return (
    <motion.div
      className="flex flex-col items-center select-none"
      // Pop in if newly added, otherwise just fade in.
      initial={isNew ? { y: -60, opacity: 0, scale: 0.4 } : { opacity: 0 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={
        isNew
          ? { type: "spring", stiffness: 260, damping: 14 }
          : { duration: 0.4 }
      }
      style={{ transform: `scale(${scale}) rotate(${rotate}deg)` }}
    >
      {/* Username label above the head */}
      <div className="mb-1 px-2 py-0.5 max-w-[120px] truncate font-doodle text-xs sm:text-sm text-black border border-black rounded-full bg-white">
        @{username}
      </div>

      {/* Gentle sway — the whole figure rocks left/right forever. */}
      <motion.div
        animate={{ rotate: [-3, 3, -3] }}
        transition={{
          duration: 2 + Math.random() * 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        style={{ transformOrigin: "50% 100%" }}
      >
        <svg
          width="48"
          height="80"
          viewBox="0 0 48 80"
          fill="none"
          stroke="black"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden
        >
          {/* head */}
          <circle cx="24" cy="12" r="8" fill="white" />
          {/* tiny smile */}
          <path d="M21 13 Q24 16 27 13" />
          {/* eyes */}
          <circle cx="21" cy="10" r="0.8" fill="black" />
          <circle cx="27" cy="10" r="0.8" fill="black" />
          {/* body */}
          <line x1="24" y1="20" x2="24" y2="50" />
          {/* arms (slightly waving) */}
          <line x1="24" y1="28" x2="10" y2="22" />
          <line x1="24" y1="28" x2="38" y2="34" />
          {/* legs */}
          <line x1="24" y1="50" x2="14" y2="70" />
          <line x1="24" y1="50" x2="34" y2="70" />
        </svg>
      </motion.div>
    </motion.div>
  );
}
