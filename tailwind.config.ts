import type { Config } from "tailwindcss";

// Black-and-white doodle theme. No colorful gradients.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Patrick Hand gives the whole site that hand-drawn feel.
        doodle: ['"Patrick Hand"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        // Soft "sketchbook" offset shadow — pure black, no color.
        doodle: "6px 6px 0 0 #000",
      },
    },
  },
  plugins: [],
};

export default config;
