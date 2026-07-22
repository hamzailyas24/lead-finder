/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#F6F7F9',
          100: '#ECEEF1',
          200: '#D8DCE2',
          300: '#B7BEC9',
          600: '#525A67',
          800: '#1B1F27',
          900: '#14171E',
          950: '#0E1116',
        },
        signal: {
          DEFAULT: '#F5A623',
          light: '#FDE7C4',
          dark: '#B9770E',
        },
        teal: {
          DEFAULT: '#14B8A6',
          light: '#CFF7F1',
        },
        coral: {
          DEFAULT: '#EF6461',
          light: '#FBDAD9',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(14,17,22,0.06), 0 1px 8px rgba(14,17,22,0.04)',
      },
    },
  },
  plugins: [],
};
