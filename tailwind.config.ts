import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF4F9A",
          soft: "#FFD6E8",
        },
        dark: "#1F2937",
      },
    },
  },
  plugins: [],
};
export default config;
