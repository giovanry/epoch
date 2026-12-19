import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-surface-elevated)",
        ink: "var(--fg-primary)",
        "ink-secondary": "var(--fg-secondary)",
        "ink-muted": "var(--fg-muted)",
        accent: "var(--accent-primary)",
        "accent-ink": "var(--accent-ink)",
        forest: "var(--accent-secondary)",
        "forest-ink": "var(--accent-secondary-ink)",
        subtle: "var(--border-subtle)",
        "accent-border": "var(--border-accent)",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Times New Roman", "Georgia", "serif"],
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        none: "0px",
        sm: "8px",
        DEFAULT: "12px",
        md: "12px",
        lg: "16px",
        xl: "24px",
      },
      boxShadow: {
        none: "none",
        raised: "var(--shadow-raised)",
      },
      maxWidth: {
        editorial: "1200px",
      },
    },
  },
  plugins: [],
};

export default config;
