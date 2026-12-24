import type { Config } from "tailwindcss";

export default {
  /* hover: only applies where a pointer can hover, so a tap never leaves a
     control stuck in its hover state. */
  future: { hoverOnlyWhenSupported: true },
  content: ["./index.html", "./src/**/*.{ts,tsx}", "!./src/components/ui/**"],
  theme: {
    screens: { sm: "560px", md: "820px", lg: "1080px", xl: "1360px" },
    extend: {
      fontFamily: {
        sans: ['"Anek"', '"Anek Fallback"', "system-ui", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      colors: {
        ink: "var(--ink)",
        paper: "var(--paper)",
        fg: { DEFAULT: "var(--fg)", 2: "var(--fg-2)" },
        line: "var(--line)",
        fill: "var(--fill)",
      },
      borderColor: { DEFAULT: "var(--line)" },
      transitionTimingFunction: { out: "var(--ease-out)", spring: "var(--ease-spring)" },
    },
  },
} satisfies Config;
