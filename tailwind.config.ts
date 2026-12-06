// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: "class",
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx,js,jsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'sans-serif'],
        display: ['var(--font-display)', 'sans-serif'],
        serif: ['var(--font-serif)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        xs: ['0.8125rem', { lineHeight: '1.25rem' }],
        sm: ['0.9375rem', { lineHeight: '1.5rem' }],
        base: ['1.0625rem', { lineHeight: '1.7rem' }],
        lg: ['1.1875rem', { lineHeight: '1.8rem' }],
        xl: ['1.375rem', { lineHeight: '1.9rem' }],
        '2xl': ['1.625rem', { lineHeight: '2.1rem' }],
        '3xl': ['2rem', { lineHeight: '2.4rem' }],
      },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        brand: 'var(--shadow-brand)',
      },
      colors: {
        background: {
          primary: 'var(--color-background-primary)',
          secondary: 'var(--color-background-secondary)',
          tertiary: 'var(--color-background-tertiary)',
          info: 'var(--color-background-info)',
          danger: 'var(--color-background-danger)',
          success: 'var(--color-background-success)',
          warning: 'var(--color-background-warning)',
        },
        text: {
          primary: 'var(--color-text-primary)',
          secondary: 'var(--color-text-secondary)',
          tertiary: 'var(--color-text-tertiary)',
          info: 'var(--color-text-info)',
          danger: 'var(--color-text-danger)',
          success: 'var(--color-text-success)',
          warning: 'var(--color-text-warning)',
        },
        border: {
          primary: 'var(--color-border-primary)',
          secondary: 'var(--color-border-secondary)',
          tertiary: 'var(--color-border-tertiary)',
          info: 'var(--color-border-info)',
          danger: 'var(--color-border-danger)',
          success: 'var(--color-border-success)',
          warning: 'var(--color-border-warning)',
        },
        // Marque
        brand: {
          50: 'var(--brand-50)', 100: 'var(--brand-100)', 200: 'var(--brand-200)',
          300: 'var(--brand-300)', 400: 'var(--brand-400)', 500: 'var(--brand-500)',
          600: 'var(--brand-600)', 700: 'var(--brand-700)', 800: 'var(--brand-800)',
          900: 'var(--brand-900)',
        },
        accent: {
          50: 'var(--accent-50)', 500: 'var(--accent-500)', 600: 'var(--accent-600)',
          // alias des anciens noms (ancien thème néon)
          cyan: 'var(--brand-500)', purple: 'var(--brand-600)',
          orange: 'var(--accent-500)', pink: 'var(--c-pink-600)',
        },
        // Catégorielles
        'c-purple': {
          50: 'var(--c-purple-50)', 600: 'var(--c-purple-600)', 800: 'var(--c-purple-800)',
        },
        'c-teal': {
          50: 'var(--c-teal-50)', 600: 'var(--c-teal-600)', 800: 'var(--c-teal-800)',
        },
        'c-coral': {
          50: 'var(--c-coral-50)', 600: 'var(--c-coral-600)', 800: 'var(--c-coral-800)',
        },
        'c-pink': {
          50: 'var(--c-pink-50)', 600: 'var(--c-pink-600)', 800: 'var(--c-pink-800)',
        },
        'c-amber': {
          50: 'var(--c-amber-50)', 600: 'var(--c-amber-600)', 800: 'var(--c-amber-800)',
        },
      },
      borderRadius: {
        'sm': 'var(--border-radius-sm)',
        'md': 'var(--border-radius-md)',
        'lg': 'var(--border-radius-lg)',
        'xl': 'var(--border-radius-xl)',
        '2xl': 'calc(var(--border-radius-xl) + 4px)',
      },
      borderWidth: {
        'px-05': '0.5px', // Custom border width for 0.5px
      },
      animation: {
        'pulse-slow': 'pulse 3s infinite',
        'bounce-slow': 'bounce 2s infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)' },
          '50%': { transform: 'translateY(-20px) translateX(10px)' },
        }
      },
    },
  },
  plugins: [],
}
export default config
