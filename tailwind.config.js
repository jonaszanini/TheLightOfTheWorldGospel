import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
    './storage/framework/views/*.php',
    './resources/views/**/*.blade.php',
    './resources/js/**/*.jsx',
    './resources/js/**/*.js',
  ],

  theme: {
    extend: {
      colors: {
        cream: '#FFFDF6',
        linen: '#FFF7E2',
        gold: '#FFD447',
        goldLight: '#FFEA9F',
        sky: '#2EB5E5',
        aqua: '#5CD1F5',
        meadow: '#6CC24A',
        meadowLight: '#8ED968',
        coral: '#F26B4E',
        coralLight: '#FF8B6B',
        ochre: '#F59E2D',
        starry: '#24375E',
        starryLight: '#34446A',
        ink: '#2B1D14',
      },
      fontFamily: {
        sans: ['Nunito', ...defaultTheme.fontFamily.sans],
        display: ['Fredoka', ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        '2xl': '1.5rem',
      },
      borderWidth: {
        3: '3px',
      },
    },
  },

  plugins: [
    forms({
      strategy: 'class',
    }),
  ],
  safelist: [
    'storybook-control',
    'storybook-form-panel',
    'storybook-form-status-success',
  ],
};