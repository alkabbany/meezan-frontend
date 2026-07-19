import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#121214",       // near-black base -- "the mat"
        panel: "#1C1D22",     // card/panel background, one step up from ink
        panel2: "#25262D",    // nested panel / hover state
        line: "#33343C",      // hairline borders on dark
        bone: "#F3EFE6",      // primary text -- off-white
        bone2: "#B7B3AA",     // secondary/muted text
        red: {
          DEFAULT: "#E4291B", // wrestling red corner
          dim: "#5C1712",
        },
        blue: {
          DEFAULT: "#1657C4", // wrestling blue corner
          dim: "#122C57",
        },
        gold: {
          DEFAULT: "#D9A62E", // elite / medal accent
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
