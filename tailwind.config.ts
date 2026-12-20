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
        /* Equinox / Maison Athletica */
        obsidian: '#0B0B0C',
        alabaster: '#F7F5F0',
        stone: '#EDEAE2',
        jet: '#0E0E10',
        graphite: '#57544E',
        'champagne-stone': '#B5AFA4',
        champagne: '#C4A46B',
        bronze: '#6E5629',

        /* Legacy aliases → Equinox (keeps existing class names working) */
        carbon: '#0B0B0C',
        neon: '#C4A46B',
        surface: '#141416',
        'surface-2': '#1A1A1C',
        line: 'rgba(247, 245, 240, 0.14)',
        'line-strong': 'rgba(247, 245, 240, 0.28)',
        'text-2': '#B5AFA4',
        'text-3': '#57544E',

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
        /* Sharp 0–2px architectural corners (status dots still use full) */
        none: '0px',
        sm: '1px',
        DEFAULT: '1px',
        md: '2px',
        lg: '2px',
        xl: '2px',
        '2xl': '2px',
        '3xl': '2px',
      },
      fontFamily: {
        heading: ['var(--font-heading)', 'Georgia', 'serif'],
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
