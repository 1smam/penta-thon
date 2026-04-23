/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
      bg: {
        DEFAULT: "#22232a",
        subtle: "#2d2e36",
        elevated: "#383943",
      },
      border: {
        DEFAULT: "#494a54",
        subtle: "#3a3b44",
      },
        accent: {
          DEFAULT: "#f59e0b",
          hover: "#d97706",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
