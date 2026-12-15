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
        kivu: {
          950: "#072028",
          900: "#0B2F3A",
          800: "#0F4C5C",
          700: "#156375",
          600: "#1E7D92",
          100: "#E0F2F5",
          50: "#F0F9FA",
        },
        emeraldRwanda: {
          700: "#146146",
          600: "#1B7F5C",
          500: "#229B70",
          100: "#E4F6EF",
          50: "#F2FBF7",
        },
        sunGold: {
          700: "#9E7310",
          600: "#C9971A",
          500: "#DDA828",
          100: "#FCF3D9",
          50: "#FEF9EC",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 4px 16px -4px rgba(15, 23, 42, 0.05)",
        elevated: "0 10px 30px -10px rgba(11, 47, 58, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
