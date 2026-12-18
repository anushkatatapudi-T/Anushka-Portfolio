/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#faf2e9', 100: '#f4dfc9', 500: 'var(--accent)', 600: 'var(--accent-hover)', 700: '#854426', 800: '#723b24', 900: '#422c24', cyan: 'var(--accent)', teal: 'var(--accent)', accent: 'var(--accent)', silver: 'var(--muted)' },
        dark: { bg: 'var(--paper)', card: 'var(--surface)', surface: 'var(--surface)', border: 'var(--line)' },
        gray: { 100: 'var(--ink)', 200: 'var(--ink)', 300: 'var(--muted)', 400: 'var(--muted)', 500: 'var(--muted)', 600: 'var(--muted)', 700: 'var(--ink)', 800: 'var(--ink)', 900: 'var(--ink)' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
