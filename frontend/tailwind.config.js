/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: 'hsl(210 40% 98%)',
        foreground: 'hsl(220 22% 12%)',
        card: 'hsl(0 0% 100%)',
        'card-foreground': 'hsl(220 22% 12%)',
        primary: {
          DEFAULT: 'hsl(211 100% 50%)',
          foreground: 'hsl(0 0% 100%)',
        },
        secondary: {
          DEFAULT: 'hsl(199 89% 48%)',
          foreground: 'hsl(0 0% 100%)',
        },
        muted: {
          DEFAULT: 'hsl(220 18% 94%)',
          foreground: 'hsl(220 9% 46%)',
        },
        accent: {
          DEFAULT: 'hsl(210 100% 96%)',
          foreground: 'hsl(211 100% 42%)',
        },
        border: 'hsl(220 16% 88%)',
        input: 'hsl(220 16% 88%)',
        ring: 'hsl(211 100% 50%)',
      },
      borderRadius: {
        lg: '1.375rem',
        md: '1rem',
        sm: '0.75rem',
      },
      fontFamily: {
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
