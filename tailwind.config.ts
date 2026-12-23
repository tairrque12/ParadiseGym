import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        night: '#0B0B0C',
        'night-2': '#151716',
        vinyl: '#08803D',
        'vinyl-deep': '#05592A',
        led: '#2EE892',
        chalk: '#F0F4F1',
        steel: '#A9B3AD',

        /* Older class names still used by unmounted components */
        obsidian: '#0B0B0C',
        carbon: '#0B0B0C',
        jet: '#0B0B0C',
        alabaster: '#F0F4F1',
        stone: '#DDE4DF',
        champagne: '#2EE892',
        'champagne-stone': '#A9B3AD',
        neon: '#2EE892',
        surface: '#151716',
        'surface-2': '#1C1F1D',
        line: 'rgba(240, 244, 241, 0.16)',
        'line-strong': 'rgba(240, 244, 241, 0.3)',
        'text-2': '#A9B3AD',
        'text-3': '#8B958F',

        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--card-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          foreground: 'var(--secondary-foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          foreground: 'var(--destructive-foreground)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '6px',
        md: '6px',
        lg: '8px',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Impact', 'sans-serif'],
        sans: ['var(--font-sans)', 'Helvetica', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        neon: 'none',
        'neon-sm': 'none',
      },
      keyframes: {
        'mobile-bar-in': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'banner-nudge': {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(4px)' },
        },
      },
      animation: {
        'mobile-bar-in': 'mobile-bar-in 180ms ease-out',
        'banner-nudge': 'banner-nudge 1.15s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

export default config
