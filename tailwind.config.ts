// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ["class"],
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
        serif: ['var(--font-serif)', 'serif'],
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
        'md': 'var(--border-radius-md)',
        'lg': 'var(--border-radius-lg)',
        'xl': 'var(--border-radius-xl)',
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