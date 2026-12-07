/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    // ---- Design tokens: the ONLY allowed values ----
    colors: {
      transparent: 'transparent',
      current: 'currentColor',

      // surfaces
      canvas: '#FBFAF7',
      paper: '#FFFFFF',
      cloud: '#FEF9E7',

      // text
      ink: '#141414',
      'ink-soft': '#6B6B6B',
      'on-ink': '#FFFFFF',

      // accents
      primary: '#FFDD00',
      'accent-lavender': '#7C5CFC',
      'accent-lavender-soft': '#EFEBFF',
      'accent-forest': '#1B4332',

      // lines
      hairline: '#EFEDE8',
      'hairline-strong': '#DCD9D2',
    },
    spacing: {
      0: '0px',
      xxs: '4px',
      xs: '8px',
      sm: '12px',
      md: '16px',
      lg: '24px',
      xl: '32px',
      xxl: '48px',
      xxxl: '64px',
      section: '96px',
      // structural helpers (still token-derived)
      full: '100%',
    },
    borderRadius: {
      none: '0px',
      sm: '8px',
      md: '16px',
      lg: '24px',
      xl: '32px',
      pill: '999px',
    },
    boxShadow: {
      none: 'none',
      card: '0 4px 16px rgba(20,20,20,0.08)',
      'soft-lift': '0 12px 32px rgba(20,20,20,0.10)',
      focus: '0 0 0 4px rgba(124,92,252,0.18)',
    },
    fontFamily: {
      display: ['ClashDisplay', 'Poppins', 'system-ui', 'sans-serif'],
      sans: ['Poppins', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
    },
    fontSize: {
      // [size, { lineHeight, letterSpacing, fontWeight }]
      'display-xl': ['clamp(2.75rem, 6.2vw, 5rem)', { lineHeight: '0.98', letterSpacing: '-0.03em', fontWeight: '700' }],
      'display-lg': ['clamp(2.25rem, 4.6vw, 3.5rem)', { lineHeight: '1.04', letterSpacing: '-0.02em', fontWeight: '700' }],
      'display-sm': ['clamp(1.5rem, 2.6vw, 2.125rem)', { lineHeight: '1.15', letterSpacing: '-0.015em', fontWeight: '600' }],
      'body-lg': ['1.0625rem', { lineHeight: '1.6', fontWeight: '400' }],
      'body-md': ['0.9375rem', { lineHeight: '1.65', fontWeight: '400' }],
      'body-sm': ['0.8125rem', { lineHeight: '1.55', fontWeight: '400' }],
      'caption-md': ['0.6875rem', { lineHeight: '1.45', fontWeight: '500' }],
      'button-lg': ['1rem', { lineHeight: '1', fontWeight: '600' }],
      'button-md': ['0.875rem', { lineHeight: '1', fontWeight: '600' }],
      'button-sm': ['0.6875rem', { lineHeight: '1', letterSpacing: '0.08em', fontWeight: '600' }],
    },
    transitionDuration: {
      fast: '140ms',
      base: '240ms',
      slow: '420ms',
    },
    transitionTimingFunction: {
      DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)',
      soft: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
    extend: {
      maxWidth: { shell: '1280px', prose: '68ch' },
      zIndex: { nav: '40', overlay: '50', modal: '60' },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-500px 0' },
          '100%': { backgroundPosition: '500px 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 420ms cubic-bezier(0.22,1,0.36,1) both',
        'pop-in': 'pop-in 240ms cubic-bezier(0.22,1,0.36,1) both',
        'slide-in': 'slide-in 240ms cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
};
