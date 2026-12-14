/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        mint: {
          home: '#4DB68D',
          dark: '#359470',
        },
        otsimo: {
          bg: '#F8FAFC',
          blue: '#00A8FF',
          blueDark: '#0077CC',
          green: '#22C55E',
          greenDark: '#15803D',
        },
        todo: {
          yellow: '#FACC15',
          yellowDark: '#CA8A04',
          coral: '#F43F5E',
          coralDark: '#BE123C',
          tv: '#374151',
          wood: '#78350F',
          woodLight: '#92400E',
        },
      },
      boxShadow: {
        otsimo: '0 14px 30px rgba(0, 168, 255, 0.12)',
        'otsimo-sm': '0 8px 20px rgba(0, 168, 255, 0.10)',
      },
      borderRadius: {
        workspace: '32px',
      },
    },
  },
  plugins: [],
};
