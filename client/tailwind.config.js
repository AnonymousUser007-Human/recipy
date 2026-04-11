import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: 'var(--color-paper)',
        ink: 'var(--color-ink)',
        surface: 'var(--color-surface)',
        muted: 'var(--color-muted)',
        border: 'var(--color-border)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: 'var(--color-primary-foreground)',
          muted: 'var(--color-primary-muted)',
        },
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        nav: 'var(--shadow-nav)',
      },
      borderRadius: {
        xl: 'var(--radius-xl)',
        lg: 'var(--radius-lg)',
        md: 'var(--radius-md)',
      },
      fontFamily: {
        sans: ['Sora', ...defaultTheme.fontFamily.sans],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      padding: {
        "p": "0.12rem"
      },
      height: {
        "carousel_mobile": "540%"
      },
      fontSize : {
        "mobile" : "0.5rem"
      },
      screens: {
        'screen320': { 'raw': '(max-width: 375px) and (max-height: 680px)' },
        'tablet': { 'raw': '(max-width: 768px) and (max-height: 1080px)' },
        'tecno': { 'raw': '(max-width: 375px) and (max-height: 680px)' }
      },
    },
  },
  plugins: [],
}
