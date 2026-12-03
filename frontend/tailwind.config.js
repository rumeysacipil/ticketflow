/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Marka rengi — indigo tonu
        brand: {
          DEFAULT: '#6366f1',
          hover:   '#4f46e5',
          light:   '#818cf8',
        },
        // Koyu tema yüzeyleri
        dark: {
          900: '#0f0f0f',  // sayfa bg
          800: '#141414',  // kart bg
          700: '#1a1a1a',  // input bg
          600: '#222222',  // border
          500: '#2a2a2a',  // hover border
          400: '#333333',  // güçlü border
          300: '#555555',  // muted text
          200: '#888888',  // secondary text
          100: '#e0e0e0',  // primary text (biraz kırık beyaz)
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  },
  plugins: [],
}
