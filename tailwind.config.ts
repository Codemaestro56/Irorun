import type { Config } from "tailwindcss";
// Irorun palette: vibrant royal blue and teal on glass, with gold highlights. Change values here to retheme everything.
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "rgba(255,255,255,0.55)",   // inputs and light panels (translucent)
        surface: "rgba(255,255,255,0.68)", // glass cards
        ink: "#10193a",                    // body text
        brand: "#1c3f9e",                  // royal blue: primary buttons
        mut: "#4b5675",                    // secondary text
        acs: "#dfe8ff",                    // pale blue tint
        accent: "#e8aa38",                 // gold: rules, highlights
        goldtext: "#7a5714",               // gold dark enough for small text
      },
      borderColor: { DEFAULT: "rgba(16,25,58,0.10)" },
      borderRadius: { lg: "0.75rem", xl: "1rem", "2xl": "1.5rem", "3xl": "2rem" },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      keyframes: {
        fadeUp: { "0%": { opacity: "0", transform: "translateY(18px)" }, "100%": { opacity: "1", transform: "none" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-10px)" } },
      },
      animation: { "fade-up": "fadeUp .8s cubic-bezier(.2,.7,.2,1) both", float: "float 8s ease-in-out infinite" },
    },
  },
  plugins: [],
} satisfies Config;
