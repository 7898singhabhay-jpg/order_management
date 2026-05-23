import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        srot: {
          950: "#0c1119",
          900: "#111827",
          800: "#1f2937",
          500: "#0ea5e9",
          400: "#38bdf8",
          300: "#7dd3fc",
        },
      },
    },
  },
  plugins: [],
};

export default config;
