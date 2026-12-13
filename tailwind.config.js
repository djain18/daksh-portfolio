/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        pixel: ['VT323', 'monospace'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"Geist Mono"', '"SF Mono"', 'Menlo', 'Consolas', 'monospace'],
      },
      colors: {
        accent: '#aa88ff',
        lime: '#e4ef4b',
        lav: '#c8b8ff',
        ink: '#dddddd',
        muted: '#8a8a8a',
        chip: '#1c1c1c',
        line: '#2a2a2a',
        panel: '#0b0b0b',
        card: '#141414',
      },
    },
  },
  plugins: [],
};
