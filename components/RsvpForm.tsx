"use client";

// The RSVP flow. One question at a time, with framer-motion transitions.
// Steps:
//   0 -> coming?              (yes / no)
//   1 -> threads username     (text, required)
//   2 -> food                 (text, optional)
//   3 -> frisbee?             (yes / no, required)
//   4 -> reminder OR "maybe next time" message
// After step 4 the user clicks the final button and we insert into Supabase,
// then call onSubmitted() so the parent can swap to the grass field.

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import QuestionCard from "./QuestionCard";
import { supabase } from "@/lib/supabaseClient";

type Answers = {
  coming: boolean | null;
  threadsUsername: string;
  food: string;
  knowsFrisbee: boolean | null;
};

type RsvpFormProps = {
  onSubmitted: () => void;
};

export default function RsvpForm({ onSubmitted }: RsvpFormProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({
    coming: null,
    threadsUsername: "",
    food: "",
    knowsFrisbee: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Move forward, but only if the current step's answer is valid.
  function next() {
    setError(null);

    if (step === 0 && answers.coming === null) {
      setError("Pick yes or no first 🙂");
      return;
    }
    if (step === 1) {
      const trimmed = answers.threadsUsername.trim();
      if (trimmed.length === 0) {
        setError("Your Threads username is required.");
        return;
      }
      if (trimmed.length > 80) {
        setError("That username is a bit too long.");
        return;
      }
      // Save the trimmed value back so submission uses the clean version.
      setAnswers((a) => ({ ...a, threadsUsername: trimmed }));
    }
    if (step === 3 && answers.knowsFrisbee === null) {
      setError("Yes or no? 🥏");
      return;
    }

    setStep((s) => s + 1);
  }

  function back() {
    setError(null);
    if (step > 0) setStep((s) => s - 1);
  }

  // The actual Supabase insert happens here.
  async function submit() {
    setError(null);
    setSubmitting(true);

    // Final guard rails — beginner-friendly explicit checks.
    const username = answers.threadsUsername.trim();
    if (!username) {
      setError("Your Threads username is required.");
      setSubmitting(false);
      return;
    }
    if (answers.coming === null || answers.knowsFrisbee === null) {
      setError("Please answer every question.");
      setSubmitting(false);
      return;
    }

    const food = answers.food.trim();

    const { error: insertError } = await supabase.from("rsvps").insert({
      coming: answers.coming,
      threads_username: username,
      food: food.length > 0 ? food : null,
      knows_frisbee: answers.knowsFrisbee,
    });

    if (insertError) {
      setError(insertError.message);
      setSubmitting(false);
      return;
    }

    onSubmitted();
  }

  return (
    <div className="w-full flex flex-col items-center">
      {/* Progress dots — purely decorative but help orient the user. */}
      <div className="flex items-center gap-2 mb-4" aria-hidden>
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-2 rounded-full border border-black transition-all ${
              i === step ? "w-8 bg-black" : i < step ? "w-3 bg-black" : "w-3 bg-white"
            }`}
          />
        ))}
      </div>

      {/* AnimatePresence with mode="wait" makes one card fully exit
          before the next one enters — gives that "fly away" feel. */}
      <AnimatePresence mode="wait">
        {step === 0 && (
          <QuestionCard
            cardKey="q-coming"
            title="Will you come to Titiwangsa this Saturday?"
          >
            <YesNo
              value={answers.coming}
              onChange={(v) => setAnswers((a) => ({ ...a, coming: v }))}
            />
          </QuestionCard>
        )}

        {step === 1 && (
          <QuestionCard
            cardKey="q-username"
            title="What is your username on Threads?"
            subtitle="No need to add the @, we'll add it for you."
          >
            <input
              type="text"
              inputMode="text"
              autoComplete="off"
              autoFocus
              placeholder="yourname"
              value={answers.threadsUsername}
              onChange={(e) =>
                setAnswers((a) => ({ ...a, threadsUsername: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  next();
                }
              }}
              maxLength={80}
              className="w-full font-doodle text-xl bg-white border-2 border-black rounded-2xl px-4 py-3 outline-none focus:shadow-doodle transition-shadow"
            />
          </QuestionCard>
        )}

        {step === 2 && (
          <QuestionCard
            cardKey="q-food"
            title="What food will you bring?"
            subtitle="Optional — leave blank if you're just bringing yourself."
          >
            <input
              type="text"
              autoComplete="off"
              autoFocus
              placeholder="small small food is enough "
              value={answers.food}
              onChange={(e) =>
                setAnswers((a) => ({ ...a, food: e.target.value }))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  next();
                }
              }}
              maxLength={200}
              className="w-full font-doodle text-xl bg-white border-2 border-black rounded-2xl px-4 py-3 outline-none focus:shadow-doodle transition-shadow"
            />
          </QuestionCard>
        )}

        {step === 3 && (
          <QuestionCard
            cardKey="q-frisbee"
            title="Do you know how to play frisbee?"
          >
            <YesNo
              value={answers.knowsFrisbee}
              onChange={(v) => setAnswers((a) => ({ ...a, knowsFrisbee: v }))}
            />
          </QuestionCard>
        )}

        {step === 4 && answers.coming && (
          <QuestionCard cardKey="reminder" title="Little Reminder">
            <ul className="font-doodle text-lg space-y-2 list-disc list-inside text-black">
              <li>Please take care of your own belongings.</li>
              <li>Bring umbrella.</li>
            </ul>
          </QuestionCard>
        )}

        {step === 4 && !answers.coming && (
          <QuestionCard cardKey="maybe-next-time" title="Aww, maybe next time 🥲">
            <p className="font-doodle text-lg text-black/70">
              Thanks for letting me know! You can still peek at who's coming.
            </p>
          </QuestionCard>
        )}
      </AnimatePresence>

      {/* Error line lives outside the card so it doesn't get animated away. */}
      {error && (
        <p className="mt-4 font-doodle text-red-700 text-base" role="alert">
          {error}
        </p>
      )}

      {/* Navigation buttons */}
      <div className="mt-6 w-full max-w-md flex gap-3">
        {step > 0 && step < 4 && (
          <DoodleButton onClick={back} variant="ghost">
            ← Back
          </DoodleButton>
        )}

        {step < 4 ? (
          <DoodleButton onClick={next} fullWidth>
            Next →
          </DoodleButton>
        ) : (
          <DoodleButton onClick={submit} fullWidth disabled={submitting}>
            {submitting
              ? "Sending..."
              : answers.coming
                ? "I got it"
                : "See the field"}
          </DoodleButton>
        )}
      </div>
    </div>
  );
}

/* ----------- small UI bits below ----------- */

// Yes/No pair used for the boolean questions.
function YesNo({
  value,
  onChange,
}: {
  value: boolean | null;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <DoodleButton
        onClick={() => onChange(true)}
        selected={value === true}
        large
      >
        Yes
      </DoodleButton>
      <DoodleButton
        onClick={() => onChange(false)}
        selected={value === false}
        large
      >
        No
      </DoodleButton>
    </div>
  );
}

// Our one-and-only button style. Black border on white, with hover/tap motion.
function DoodleButton({
  children,
  onClick,
  variant = "primary",
  selected = false,
  fullWidth = false,
  large = false,
  disabled = false,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "ghost";
  selected?: boolean;
  fullWidth?: boolean;
  large?: boolean;
  disabled?: boolean;
}) {
  const base =
    "font-doodle border-2 border-black rounded-2xl px-5 py-3 text-xl transition-shadow";
  const tone =
    variant === "ghost"
      ? "bg-white text-black"
      : selected
        ? "bg-black text-white"
        : "bg-white text-black hover:shadow-doodle";
  const size = large ? "py-5 text-2xl" : "";
  const width = fullWidth ? "flex-1" : "";

  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileHover={disabled ? undefined : { scale: 1.03 }}
      whileTap={disabled ? undefined : { scale: 0.96, rotate: -1 }}
      className={`${base} ${tone} ${size} ${width} disabled:opacity-50`}
    >
      {children}
    </motion.button>
  );
}
