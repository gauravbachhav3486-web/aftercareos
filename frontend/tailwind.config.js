/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#142D4E",
        teal: "#16A6A1",
        canvas: "#F7F9FC",
        ink: "#172B45",
      },
    },
  },
  plugins: [],
};
