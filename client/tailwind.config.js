/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        nexus: {
          dark: '#0a0d14',
          panel: 'rgba(16, 24, 39, 0.85)',
          border: '#1f293d',
          cyan: '#00f0ff',
          purple: '#9d4edd',
          amber: '#ffaa00',
          blue: '#3a86ff'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
