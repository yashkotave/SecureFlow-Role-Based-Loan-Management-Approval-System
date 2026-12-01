/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#101b26',
        muted: '#647383',
        line: '#e5e9e9',
        paper: '#f6f8f6',
        mint: '#c9f27a',
        forest: '#173e35',
      },
      boxShadow: {
        soft: '0 20px 60px rgba(16, 27, 38, .08)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
