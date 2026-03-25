/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        height: {
          0: '#f1f5f9',
          1: '#bae6fd',
          2: '#7dd3fc',
          3: '#38bdf8',
          4: '#0ea5e9',
          5: '#0369a1',
        },
      },
    },
  },
  plugins: [],
};
