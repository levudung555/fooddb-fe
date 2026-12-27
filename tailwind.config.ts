import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF6B35",
          hover: "#E85A28",
          soft: "#FFF0E8",
        },
        background: "#FFF8F2",
        surface: "#FFFFFF",
        ink: "#1E293B",
        secondary: "#64748B",
        border: "#E2E8F0",
        success: "#16A34A",
        error: "#DC2626",
        warning: "#F59E0B",
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(30, 41, 59, 0.06)",
        card: "0 2px 12px -2px rgba(30, 41, 59, 0.05)",
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.96) translateY(6px)" },
          "100%": { opacity: "1", transform: "scale(1) translateY(0)" },
        },
        floatGentle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        badgePop: {
          "0%": { transform: "scale(0.65)" },
          "60%": { transform: "scale(1.12)" },
          "100%": { transform: "scale(1)" },
        },
        sceneEnter: {
          "0%": { opacity: "0", transform: "translateY(12px) scale(0.992)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        drawerDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drawerRight: {
          "0%": { opacity: "0", transform: "translateX(-16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fadeIn 0.25s ease-out both",
        "scale-in": "scaleIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) both",
        "float-gentle": "floatGentle 4.5s ease-in-out infinite",
        "badge-pop": "badgePop 0.26s ease-out both",
        "scene-enter": "sceneEnter 0.38s cubic-bezier(0.22, 1, 0.36, 1) both",
        "drawer-down": "drawerDown 0.24s cubic-bezier(0.16, 1, 0.3, 1) both",
        "drawer-right": "drawerRight 0.26s cubic-bezier(0.16, 1, 0.3, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
