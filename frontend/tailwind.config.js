/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F6',
        surface: '#FFFFFF',
        forest: {
          DEFAULT: '#1B4332',
          hover: '#143326',
          muted: '#2D6A4F'
        },
        sage: {
          DEFAULT: '#D8F3DC',
          soft: '#ECFDF3',
          border: '#B7E4C7'
        },
        slateink: {
          DEFAULT: '#111827',
          secondary: '#4B5563',
          muted: '#6B7280'
        },
        line: '#E5E7EB'
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
