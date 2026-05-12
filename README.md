# Titiwangsa RSVP

A simple, fun, doodle-style RSVP site. Built with Next.js, TypeScript, Tailwind, Supabase, and Framer Motion.

Black ink, white paper, stickmen on grass.

## What you get

- One question at a time on a floating doodle question board.
- Friendly slide / fly-away animations between questions.
- Black-and-white SVG stickmen with their Threads handle floating above their head.
- A curved grass field they stand on, with a doodle sun and cloud.
- Live updates: when someone new RSVPs, their stickman pops in via Supabase Realtime (with a 5-second poll fallback).

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Create your env file and fill in your Supabase keys
cp .env.example .env.local

# 3. Run the dev server
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Setting up Supabase

1. Go to [app.supabase.com](https://app.supabase.com) and create a new project.
2. In **Project Settings → API**, copy the **Project URL** and **anon public** key.
3. Paste them into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
   ```
4. Open the **SQL Editor** in the Supabase dashboard, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This will:
   - Create the `rsvps` table
   - Enable Row Level Security
   - Allow public `select` + `insert` (but no update or delete)
   - Add the table to the realtime publication

That's it — the site is ready to use.

## Project structure

```
app/
├── layout.tsx        # Loads the Patrick Hand font, sets metadata
├── page.tsx          # Switches between the form and the grass field
└── globals.css       # Tailwind + a few base styles

components/
├── QuestionCard.tsx  # The floating doodle board with enter/exit animation
├── RsvpForm.tsx      # The 5-step flow + Supabase insert
├── GrassField.tsx    # The final scene with realtime subscription
└── Stickman.tsx      # Hand-drawn SVG stickman with a swaying body

lib/
└── supabaseClient.ts # Single shared Supabase client + Rsvp type

supabase/
└── schema.sql        # Database schema + RLS policies
```

## The flow

1. **Will you come to Titiwangsa this Saturday?** — Yes / No
2. **What is your username on Threads?** — text (required)
3. **What food will you bring?** — text (optional)
4. **Do you know how to play frisbee?** — Yes / No
5. **Little Reminder** (if coming) or **Aww, maybe next time 🥲** (if not)
6. Submit → save to Supabase → show the grass field

If you answer "No" to coming, we still save your RSVP and you can still see the field — your stickman just won't appear on it.

## Validation

- Threads username is **required** and trimmed.
- Both Yes/No answers are **required**.
- Food is optional.
- Both the client and the database insert policy reject empty usernames.

## Notes

- The whole UI is black on white — no colors, no gradients. The hand-drawn feel comes from the [Patrick Hand](https://fonts.google.com/specimen/Patrick+Hand) font, thin black borders, and a 6px black offset shadow on the question board.
- The stickman is a real SVG (circle head + lines), so it scales cleanly and never looks blurry. No images needed.
- Realtime subscribes to `INSERT` events on `public.rsvps`. If realtime is disabled for some reason, the page also polls every 5 seconds as a fallback.

## Deploy

Push to GitHub and import into [Vercel](https://vercel.com). Set the same two env vars in the Vercel project settings.

Enjoy 🌳
