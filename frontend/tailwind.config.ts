import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B0F1E",
        surface: "#141A30",
        "surface-raised": "#1B2340",
        line: "#262E4A",
        mist: "#8B93B5",
        paper: "#EDEFF8",
        teal: {
          DEFAULT: "#4FE3C1",
          dim: "#2E9C87",
          glow: "#7CF3D8",
        },
        coral: {
          DEFAULT: "#FF8B5E",
          dim: "#C9663F",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        "bar-glint": {
  "0%": { transform: "translateX(-100%)" },
  "100%": { transform: "translateX(600%)" },
},
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-border": {
          "0%, 100%": { borderColor: "#262E4A" },
          "50%": { borderColor: "#4FE3C1" },
        },
        "dash-flow": {
          "0%": { strokeDashoffset: "24" },
          "100%": { strokeDashoffset: "0" },
        },
        "count-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        "slide-across": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(400%)" },
        },
      },
      animation: {
        "bar-glint": "bar-glint 1.6s ease-out",
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-border": "pulse-border 2s ease-in-out infinite",
        "dash-flow": "dash-flow 1s linear infinite",
        "slide-across": "slide-across 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;