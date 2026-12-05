export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#14213D', mist: '#F3F5F8', line: '#DDE2EA',
        brand: { DEFAULT: '#1F7A74', dark: '#175D58', soft: '#E4F2F0' },
        saffron: { DEFAULT: '#F2A93B', soft: '#FDF1DB' }
      },
      fontFamily: { display: ['Sora', 'sans-serif'], sans: ['Manrope', 'sans-serif'] }
    }
  },
  plugins: []
};
