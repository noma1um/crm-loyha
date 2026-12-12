/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crm: {
          black: "#0A0A0A",
          card: "#121212",
          surface: "#1B1B1B",
          border: "#2A2A2A",
          orange: "#FF5500",
          orangeHover: "#FF6E26",
          gray: "#9CA3AF"
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      }
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        crmDark: {
          "primary": "#FF5500",
          "secondary": "#2A2A2A",
          "accent": "#FF6E26",
          "neutral": "#121212",
          "base-100": "#0A0A0A",
          "base-200": "#121212",
          "base-300": "#1B1B1B",
          "info": "#38BDF8",
          "success": "#34D399",
          "warning": "#FBBF24",
          "error": "#F87171",
        },
      },
    ],
  },
}
