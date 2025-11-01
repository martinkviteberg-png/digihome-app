/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#cf97fc',
        dark: '#0f0f1a',
        'dark-secondary': '#1a1a2e',
        'dark-tertiary': '#1f1f2e',
      },
    },
  },
  plugins: [],
}