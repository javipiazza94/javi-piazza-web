/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#FAFAF7',
          primary: '#1B3A5C',
          'primary-dark': '#122845',
          accent: '#D4763B',
          'accent-dark': '#B85E27',
          text: '#2D2D2D',
          surface: '#F0EDE8',
          muted: '#8A8480',
        },
      },
      fontFamily: {
        display: ['Outfit', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(27, 58, 92, 0.08)',
        'card-hover': '0 8px 32px rgba(27, 58, 92, 0.14)',
        float: '0 4px 24px rgba(27, 58, 92, 0.20)',
      },
      borderRadius: {
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
    },
  },
  plugins: [],
};
