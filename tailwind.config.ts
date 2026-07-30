import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // --- CHANGED for light/print background ---
        ink: "#F5F5F2",       // was #121214 (near-black) -- page background
        panel: "#FFFFFF",     // was #1C1D22 -- card background
        panel2: "#EDEDE9",    // was #25262D -- nested panel / progress-bar track
        line: "#D8D8D3",      // was #33343C -- hairline borders
        bone: "#1A1A1C",      // was #F3EFE6 -- primary text (was off-white, now near-black)
        bone2: "#5A5A56",     // was #B7B3AA -- secondary/muted text

        // --- UNCHANGED, exactly as before ---
        red: {
          DEFAULT: "#E4291B",
          dim: "#5C1712",
        },
        blue: {
          DEFAULT: "#1657C4",
          dim: "#122C57",
        },
        gold: {
          DEFAULT: "#D9A62E",
          dim: "#4A3A15",
        },
      },
      fontFamily: {
        display: ["var(--font-oswald)", "sans-serif"],
        body: ["var(--font-plex-sans)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
        arabic: ["var(--font-noto-arabic)", "sans-serif"],
      },
      letterSpacing: {
        wide2: "0.08em",
        wide3: "0.16em",
      },
    },
  },
  plugins: [],
};
export default config;
