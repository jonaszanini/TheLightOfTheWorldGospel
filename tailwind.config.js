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
        // Primary Storybook Design System tokens
        parchment: '#FAF5EA',
        limestone: '#F2E6D0',
        sanddark: '#E5D3B3',
        bark: '#2B1D14',
        barksoft: '#5A4638',
        amberlamp: '#E09F3E',
        amberglow: '#FFF3D1',
        amberdeep: '#C68324',
        olive: '#6B8058',
        olivedeep: '#4E6140',
        olivelight: '#E6EEDF',
        dusk: '#355570',
        duskdeep: '#243B4F',
        dusklight: '#DCE7F0',
        surface: '#FFFDF9',
        sandline: '#E3D7C3',
        sandedge: '#DDD0BA',

        // Harmonized legacy aliases for full backwards compatibility
        cream: '#FAF5EA',
        linen: '#F2E6D0',
        ink: '#2B1D14',
        gold: '#E09F3E',
        goldLight: '#FFF3D1',
        ochre: '#C68324',
        meadow: '#6B8058',
        meadowLight: '#E6EEDF',
        sky: '#355570',
        aqua: '#DCE7F0',
        starry: '#243B4F',
        starryLight: '#355570',
        coral: '#B84A32',
        coralLight: '#D4654C',
      },
      fontFamily: {
        story: ['Fraunces', 'Georgia', 'serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Nunito', ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      borderWidth: {
        3: '3px',
      },
      boxShadow: {
        storybook: '0 6px 20px rgba(43, 29, 20, 0.05)',
        'storybook-soft': '0 4px 14px rgba(43, 29, 20, 0.05)',
        'storybook-interactive': '0 3px 0 rgba(43, 29, 20, 0.08), 0 8px 18px rgba(43, 29, 20, 0.05)',
        'storybook-btn': '0 2px 0 rgba(43, 29, 20, 0.10)',
      },
    },
  },

  plugins: [forms],
  safelist: [
    'storybook-control',
    'storybook-form-panel',
    'storybook-form-status-success',
  ],
};
