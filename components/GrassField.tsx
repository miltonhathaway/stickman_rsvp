"use client";

// The final scene: white background, a big curved black-outline grass field
// at the bottom, and stickmen scattered along the curve. We listen for new
// RSVPs through Supabase Realtime and pop them in as they come.

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { supabase, type Rsvp } from "@/lib/supabaseClient";
import Stickman from "./Stickman";

// Deterministic "random-looking" jitter from a string (the RSVP id).
// We want each user's position to be stable across renders, but spread out.
function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// Map an id to an x position % along the field, plus tiny scale/rotation
// variations so the crowd doesn't look like a grid.
// rank/total are used to spread stickmen evenly; jitter comes from the hash.
function layoutFor(id: string, rank: number, total: number) {
  const h = hash(id);
  // Spread evenly 8% .. 92%, then add ±4% jitter so it looks hand-placed.
  const base = total <= 1 ? 50 : 8 + (rank / (total - 1)) * 84;
  const jitter = (h % 9) - 4; // -4 .. +4
  const xPct = Math.max(8, Math.min(92, base + jitter));
  const scale = 0.85 + ((h >> 3) % 30) / 100; // 0.85 .. 1.14
  const rotate = -6 + ((h >> 6) % 12); // -6 .. +5 degrees
  return { xPct, scale, rotate };
}

export default function GrassField() {
  const [guests, setGuests] = useState<Rsvp[]>([]);
  const [loading, setLoading] = useState(true);
  // Track which ids were inserted in this session (for the pop-in animation).
  const newIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    // 1. Initial fetch — everyone who is coming.
    async function loadGuests() {
      const { data, error } = await supabase
        .from("rsvps")
        .select("*")
        .eq("coming", true)
        .order("created_at", { ascending: true });

      if (cancelled) return;
      if (!error && data) setGuests(data as Rsvp[]);
      setLoading(false);
    }
    loadGuests();

    // 2. Realtime: append new rows as they come in.
    const channel = supabase
      .channel("rsvps-changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "rsvps" },
        (payload) => {
          const row = payload.new as Rsvp;
          if (!row.coming) return; // No-shows don't appear on the field.
          newIdsRef.current.add(row.id);
          setGuests((prev) =>
            prev.some((g) => g.id === row.id) ? prev : [...prev, row]
          );
        }
      )
      .subscribe();

    // 3. Safety net: poll every 5 seconds in case realtime isn't enabled.
    const pollId = window.setInterval(loadGuests, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, []);

  // Pre-compute layout once per guest list.
  // Sort by hash so positions stay stable as new guests join (they slot in by
  // hash rank rather than pushing everyone to new spots).
  const placed = useMemo(() => {
    const sorted = [...guests].sort((a, b) => hash(a.id) - hash(b.id));
    return sorted.map((g, i) => ({
      guest: g,
      ...layoutFor(g.id, i, sorted.length),
    }));
  }, [guests]);

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      {/* Top label */}
      <div className="text-center mb-4">
        <h2 className="font-doodle text-3xl sm:text-4xl text-black">
          See you at Titiwangsa 🌳
        </h2>
        <p className="font-doodle text-base text-black/70 mt-1">
          {loading
            ? "Counting heads..."
            : `${guests.length} ${guests.length === 1 ? "person is" : "people are"} coming`}
        </p>
      </div>

      {/* The field is a fixed-aspect box so layout is predictable. */}
      <div
        className="relative w-full"
        style={{ aspectRatio: "16 / 9", minHeight: "320px" }}
      >
        {/* The big curved black-outline ground. */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 800 450"
          preserveAspectRatio="none"
          aria-hidden
        >
          {/* Soft semicircle/curve along the bottom. */}
          <path
            d="M -20 360 Q 400 240 820 360 L 820 470 L -20 470 Z"
            fill="white"
            stroke="black"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* A few grass tufts to feel doodly. */}
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 30 + i * 56 + ((i * 17) % 18);
            const y = 360 + Math.sin(i * 1.3) * 8 + 25;
            return (
              <g key={i} stroke="black" strokeWidth="2" strokeLinecap="round">
                <line x1={x} y1={y} x2={x - 4} y2={y - 10} />
                <line x1={x} y1={y} x2={x} y2={y - 12} />
                <line x1={x} y1={y} x2={x + 4} y2={y - 10} />
              </g>
            );
          })}
          {/* A tiny doodle sun in the corner */}
          <g
            stroke="black"
            strokeWidth="2"
            fill="white"
            strokeLinecap="round"
          >
            <circle cx="700" cy="80" r="28" />
            <line x1="700" y1="30" x2="700" y2="14" />
            <line x1="700" y1="146" x2="700" y2="130" />
            <line x1="650" y1="80" x2="634" y2="80" />
            <line x1="766" y1="80" x2="750" y2="80" />
            <line x1="665" y1="45" x2="654" y2="34" />
            <line x1="735" y1="45" x2="746" y2="34" />
            <line x1="665" y1="115" x2="654" y2="126" />
            <line x1="735" y1="115" x2="746" y2="126" />
          </g>
          {/* A lone cloud */}
          <g stroke="black" strokeWidth="2" fill="white">
            <path d="M 80 80 q 0 -22 22 -22 q 6 -16 24 -16 q 22 0 26 18 q 18 0 18 18 q 0 16 -18 16 H 102 q -22 0 -22 -14 Z" />
          </g>
        </svg>

        {/* Stickmen layer — absolutely positioned along the curve. */}
        <div className="absolute inset-0">
          <AnimatePresence>
            {placed.map(({ guest, xPct, scale, rotate }) => (
              <div
                key={guest.id}
                className="absolute"
                style={{
                  // Position along the curve. The curve dips in the middle,
                  // so we lift middle stickmen slightly. (Pure visual touch.)
                  left: `${xPct}%`,
                  bottom: `${10 + Math.sin((xPct / 100) * Math.PI) * 14}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <Stickman
                  username={guest.threads_username}
                  isNew={newIdsRef.current.has(guest.id)}
                  scale={scale}
                  rotate={rotate}
                />
              </div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Refresh / share row */}
      <div className="mt-6 text-center font-doodle text-sm text-black/60">
        Updates live — new RSVPs pop in by themselves 🌱
      </div>
    </div>
  );
}
