import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "rgb(var(--color-forest-rgb) / <alpha-value>)",
          hover: "rgb(var(--color-forest-hover-rgb) / <alpha-value>)",
          ink: "rgb(var(--color-forest-ink-rgb) / <alpha-value>)",
        },
        sage: {
          soft: "rgb(var(--color-sage-soft-rgb) / <alpha-value>)",
        },
        gold: {
          DEFAULT: "rgb(var(--color-gold-rgb) / <alpha-value>)",
          ink: "rgb(var(--color-gold-ink-rgb) / <alpha-value>)",
        },
        sand: {
          DEFAULT: "rgb(var(--color-sand-rgb) / <alpha-value>)",
        },
        surface: {
          DEFAULT: "rgb(var(--color-surface-rgb) / <alpha-value>)",
        },
        ink: {
          DEFAULT: "rgb(var(--color-ink-rgb) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--color-muted-rgb) / <alpha-value>)",
        },
        borderline: {
          DEFAULT: "rgb(var(--color-border-rgb) / <alpha-value>)",
        },
        hero: {
          DEFAULT: "rgb(var(--color-hero-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-dm-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        soft: "var(--shadow-soft)",
        card: "var(--shadow-card)",
      },
    },
  },
  plugins: [],
};

export default config;
