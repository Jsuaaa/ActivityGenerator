export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
        serif: ['IBM Plex Serif', 'serif'],
        display: ['Fraunces', 'serif'],
      },
    },
  },
  plugins: [],
}
