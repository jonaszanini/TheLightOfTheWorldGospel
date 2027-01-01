import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './app-src/index.html',
    './app-src/**/*.{js,jsx}',
    './resources/js/Components/PlayLearn/**/*.{js,jsx}',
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
        olivedeep: '#4E6140',
        olivelight: '#E6EEDF',
        dusk: '#355570',
        duskdeep: '#243B4F',
        dusklight: '#DCE7F0',
        surface: '#FFFDF9',
        sandline: '#E3D7C3',
        sandedge: '#DDD0BA',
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
        storybook: '0 6px 20px rgba(43, 29, 20, 0.05)',
        'storybook-soft': '0 4px 14px rgba(43, 29, 20, 0.05)',
        'storybook-interactive': '0 3px 0 rgba(43, 29, 20, 0.08), 0 8px 18px rgba(43, 29, 20, 0.05)',
        'storybook-btn': '0 2px 0 rgba(43, 29, 20, 0.10)',
      },
    },
  },
  plugins: [forms],
};
