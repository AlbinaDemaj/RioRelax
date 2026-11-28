/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        shell: "#FAF7F1",
        sand: "#EFE6D6",
        dune: "#D8C7A8",
        deep: "#0E2433",
        abyss: "#163447",
        mist: "#5E6E78",
        sea: { DEFAULT: "#1D6A73", dark: "#154F56", light: "#2B8590" },
        gold: "#C9A45C",
        palm: "#4F7A5A",
        coral: "#C2553F",
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["'DM Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(14,36,51,.05), 0 14px 34px -14px rgba(14,36,51,.2)",
        lift: "0 30px 60px -25px rgba(14,36,51,.4)",
      },
      keyframes: {
        "fade-in": { from: { opacity: 0 }, to: { opacity: 1 } },
        kenburns: { from: { transform: "scale(1.08)" }, to: { transform: "scale(1)" } },
      },
      animation: {
        "fade-in": "fade-in .4s ease-out both",
        kenburns: "kenburns 7s ease-out both",
      },
    },
  },
  plugins: [],
};
