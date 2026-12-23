/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#20242C",
        graphite: "#20242C",
        "graphite-2": "#343B46",
        teal: "#4169E1",
        cobalt: "#4169E1",
        canvas: "#EEF1F5",
        ink: "#20242C",
        line: "#DCE1E8",
        muted: "#788394",
        slate: {
          50: "#F7F9FB",
          100: "#F1F4F8",
          200: "#DCE1E8",
          300: "#C6CDD8",
          400: "#9AA4B2",
          500: "#788394",
          600: "#5C6675",
          700: "#3F4754",
          800: "#2A303A",
          900: "#20242C",
        },
      },
    },
  },
  plugins: [],
};
