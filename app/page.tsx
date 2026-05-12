"use client";

// Top-level page. Manages one piece of state: have we submitted yet?
// Before submission: show the RSVP flow.
// After submission: show the grass field.

import { useState } from "react";
import { motion } from "framer-motion";
import RsvpForm from "@/components/RsvpForm";
import GrassField from "@/components/GrassField";

export default function HomePage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="min-h-screen w-full bg-white flex flex-col items-center px-4 py-8 sm:py-12">
      <motion.header
        initial={{ y: -16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-center mb-8"
      >
        <h1 className="font-doodle text-4xl sm:text-5xl tracking-tight text-black">
          脆友见面会
        </h1>
        <p className="font-doodle text-base sm:text-lg text-black/70 mt-1">
let's hangout this Saturday.        </p>
      </motion.header>

      {!submitted ? (
        <RsvpForm onSubmitted={() => setSubmitted(true)} />
      ) : (
        <GrassField />
      )}

      <footer className="mt-12 font-doodle text-xs text-black/40 text-center">
        made by @miltonhathaway
      </footer>
    </main>
  );
}
