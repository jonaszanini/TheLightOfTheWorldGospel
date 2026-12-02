import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
    './storage/framework/views/*.php',
    './resources/views/**/*.blade.php',
    './resources/js/**/*.jsx',
  ],

  theme: {
    extend: {
      colors: {
        cream: '#FDFBF7',
        sky: '#E0F2FE',
        olive: '#DCFCE7',
        gold: '#D99B26',
        navy: '#1E293B',
      },
      fontFamily: {
        sans: ['Nunito', ...defaultTheme.fontFamily.sans],
        display: ['Fraunces', ...defaultTheme.fontFamily.serif],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(30, 41, 59, 0.08)',
      },
      borderRadius: {
        '2xl': '1rem',
      },
    },
  },

  plugins: [forms],
};