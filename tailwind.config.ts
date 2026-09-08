import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#F5F5F2",
        panel: "#FFFFFF",
        panel2: "#EDEDE9",
        line: "#D8D8D3",
        bone: "#1A1A1C",
        bone2: "#5A5A56",
        red: { DEFAULT: "#E4291B", dim: "#5C1712" },
        blue: { DEFAULT: "#1657C4", dim: "#122C57" },
        gold: { DEFAULT: "#D9A62E", dim: "#4A3A15" },
      },
      fontFamily: {
        display: ["var(--font-oswald)", "sans-serif"],
        body: ["var(--font-plex-sans)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
        arabic: ["var(--font-noto-arabic)", "sans-serif"],
      },
      letterSpacing: { wide2: "0.08em", wide3: "0.16em" },
    },
  },
  plugins: [],
};
export default config;
