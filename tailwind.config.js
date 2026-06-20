/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#f0f6ff',
          100: '#e0edff',
          200: '#b9d6ff',
          300: '#7cb0ff',
          400: '#3684ff',
          500: '#0d61f5',
          600: '#0048d1',
          700: '#0038a8',
          800: '#003185',
          900: '#072b6b',
          950: '#0a1a3d',
        },
        navy: {
          50: '#f1f5fb',
          100: '#e3ebf5',
          200: '#c3d3e9',
          300: '#98b3d6',
          400: '#668cbf',
          500: '#446ca6',
          600: '#33558a',
          700: '#2a456e',
          800: '#263b5c',
          900: '#1e3a5f',
          950: '#0f1f35',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
      },
    },
  },
  plugins: [],
};
