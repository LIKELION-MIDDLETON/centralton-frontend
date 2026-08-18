/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#000000',
        cream: '#f6f4ea',
        olive: '#9bce26',
        aloe: '#b7d85f',
        pistachio: '#e8f0ce',
        line: '#e5e2d8',
        muted: '#5f5d55',
        soft: '#f2f0e8',
      },
      borderRadius: {
        card: '20px',
      },
      spacing: {
        18: '72px',
      },
    },
  },
  plugins: [],
};
