import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app-src/index.html',
    './app-src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: '#FAF5EA',
        limestone: '#F2E6D0',
        sanddark: '#E5D3B3',
        bark: '#2B1D14',
        barksoft: '#5A4638',
        amberlamp: '#E09F3E',
        amberglow: '#FFF3D1',
        amberdeep: '#C68324',
        olive: '#6B8058',
        olivelight: '#E6EEDF',
        dusk: '#355570',
        duskdeep: '#243B4F',
        dusklight: '#DCE7F0',
        sea: '#5D8AA8',
        coral: '#B84A32',
        coralLight: '#D4654C',
      },
      fontFamily: {
        story: ['Fraunces', 'Georgia', 'serif'],
        display: ['Fredoka', 'Fraunces', 'Georgia', 'serif'],
        sans: ['Nunito', ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        storybook: '0 5px 0 #2B1D14',
        'storybook-soft': '0 4px 0 #2B1D14',
        'storybook-btn': '0 4px 0 #2B1D14',
      },
    },
  },
  plugins: [forms],
};
