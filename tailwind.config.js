/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#020617',
          navy: '#060B28',
          card: '#0F172A',
          cardAlt: '#10194A',
          blue: '#0EA5FF',
          cyan: '#28C7FF',
          cyanSoft: '#22D3EE',
          purple: '#A45DFF',
          purpleSoft: '#C084FC',
          indigo: '#151277',
          text: '#E5E7EB',
          muted: '#94A3B8',
          error: '#F87171',
          success: '#34D399',
        },
      },
      borderRadius: {
        brand: '14px',
      },
      boxShadow: {
        glow: '0 0 28px -6px rgba(14, 165, 255, 0.45), 0 0 18px -6px rgba(164, 93, 255, 0.35)',
        card: '0 8px 32px rgba(2, 6, 23, 0.55)',
      },
    },
  },
  plugins: [],
};
