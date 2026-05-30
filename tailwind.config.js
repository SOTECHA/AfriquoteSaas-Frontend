/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1D9E75',
          dark: '#0F6E56',
          tint: '#E1F5EE',
          tint2: '#f0faf6',
        },
        ink: { DEFAULT: '#0e1410', 2: '#3d4a3f', 3: '#7a8c7c' },
        paper: '#fafaf8',
        cream: '#f4f2ec',
        amber: { DEFAULT: '#c47f1a', light: '#fef3d8' },
        danger: '#d94040',
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Cabinet Grotesk"', 'system-ui', 'sans-serif'],
      },
      borderRadius: { xl: '20px', '2xl': '32px' },
      boxShadow: {
        soft: '0 1px 3px rgba(14,20,16,0.06), 0 8px 24px -12px rgba(14,20,16,0.12)',
      },
    },
  },
  plugins: [],
};
