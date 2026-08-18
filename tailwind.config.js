/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        ink: '#000000',
        cream: '#fbfcfc',
        olive: '#2cad5d',
        aloe: '#2cad5d',
        pistachio: '#f1fbf5',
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
