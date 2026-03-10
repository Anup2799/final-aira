import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      backgroundImage:{
        hero:"linear-gradient(135deg,#2b1c88 0%,#2c46d5 50%,#1c2086 100%)"
      }
    },
  },
  plugins: [],
};

export default config;