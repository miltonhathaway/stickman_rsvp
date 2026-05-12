// Single shared Supabase client for the whole app.
// We keep it tiny so beginners can read the whole file in one glance.

import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anon) {
  // Throw early — better than mysterious failures inside components.
  throw new Error(
    "Missing Supabase env vars. Copy .env.example to .env.local and fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
  );
}

export const supabase = createClient(url, anon);

// The shape of a row in the `rsvps` table.
export type Rsvp = {
  id: string;
  coming: boolean;
  threads_username: string;
  food: string | null;
  knows_frisbee: boolean;
  created_at: string;
};
