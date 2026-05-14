/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(250 20% 4%)',
        foreground: 'hsl(0 0% 95%)',
        card: 'hsl(250 20% 6%)',
        'card-foreground': 'hsl(0 0% 95%)',
        primary: {
          DEFAULT: 'hsl(260 75% 70%)',
          foreground: 'hsl(0 0% 100%)',
        },
        secondary: {
          DEFAULT: 'hsl(170 80% 50%)',
          foreground: 'hsl(0 0% 0%)',
        },
        muted: {
          DEFAULT: 'hsl(250 10% 15%)',
          foreground: 'hsl(0 0% 60%)',
        },
        accent: {
          DEFAULT: 'hsl(250 10% 15%)',
          foreground: 'hsl(0 0% 95%)',
        },
        border: 'hsl(250 10% 15%)',
        input: 'hsl(250 10% 15%)',
        ring: 'hsl(260 75% 70%)',
      },
      borderRadius: {
        lg: '1rem',
        md: '0.75rem',
        sm: '0.5rem',
      },
      fontFamily: {
        display: ['Quicksand', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
