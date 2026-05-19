export default {
  darkMode: 'class',
  content: [
    './index.html',
    './login.html',
    './pages/**/*.html',
    './cliente/**/*.html',
    './js/**/*.js'
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      colors: {
        primary: {
          DEFAULT: '#a855f7',
          hover: '#6b21a8'
        }
      }
    }
  },
  plugins: []
};
