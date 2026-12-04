/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Qcena Design System — alinhado com apps/web/src/app/globals.css (#f9572a)
        brand: {
          50: "#FFF3EE",
          100: "#FFE3D6",
          200: "#FFC3AC",
          300: "#FF9B77",
          400: "#FF7145",
          500: "#F9572A",
          600: "#E04318",
          700: "#B3320F",
          800: "#8F280D",
          900: "#73230F",
          950: "#3E1005",
        },
        surface: {
          light: "#FAF6F0",
          "light-card": "#FFFFFF",
          "light-muted": "#F2EDE6",
          dark: "#141210",
          "dark-card": "#1D1A17",
          "dark-muted": "#2B2723",
        },
        qcena: {
          primary: "#F9572A",
          deep: "#B3320F",
          ember: "#D9531E",
          night: "#141210",
          paper: "#F3EDE4",
          foreground: "#201D1A",
          "foreground-dark": "#F5F1E8",
          muted: "#635B53",
          "muted-dark": "#B0A79A",
          border: "#E6DFD5",
          "border-dark": "#2F2A25",
        },
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
      },
    },
  },
  plugins: [],
};
