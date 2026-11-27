/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vinnagam: {
          green: '#0F4C3A',
          gold: '#D4AF37',
          cream: '#F8F9F5'
        }
      }
    }
  },
  plugins: []
};
