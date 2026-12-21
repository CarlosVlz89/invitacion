/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: 'rgb(var(--bg-cream-rgb) / <alpha-value>)',
        'cream-deep': 'rgb(var(--bg-cream-deep-rgb) / <alpha-value>)',
        parchment: 'rgb(var(--surface-parchment-rgb) / <alpha-value>)',
        'sage-linen': 'rgb(var(--surface-sage-linen-rgb) / <alpha-value>)',
        card: 'rgb(var(--bg-card-rgb) / <alpha-value>)',
        espresso: 'rgb(var(--text-espresso-rgb) / <alpha-value>)',
        mocha: 'rgb(var(--text-mocha-rgb) / <alpha-value>)',
        moka: 'rgb(var(--text-mocha-rgb) / <alpha-value>)',
        muted: 'rgb(var(--text-muted-rgb) / <alpha-value>)',
        divider: 'rgb(var(--border-divider-rgb) / <alpha-value>)',
        olive: 'rgb(var(--accent-olive-rgb) / <alpha-value>)',
        'olive-deep': 'rgb(var(--surface-olive-deep-rgb) / <alpha-value>)',
        'antique-gold': 'rgb(var(--accent-antique-gold-rgb) / <alpha-value>)',
        'old-gold': 'rgb(var(--accent-old-gold-line-rgb) / <alpha-value>)',
        'olive-envelope': 'rgb(var(--surface-olive-envelope-rgb) / <alpha-value>)',
        'olive-envelope-dark': 'rgb(var(--surface-olive-envelope-dark-rgb) / <alpha-value>)',
        sage: 'rgb(var(--swatch-sage-rgb) / <alpha-value>)',
        burgundy: 'rgb(var(--accent-burgundy-rgb) / <alpha-value>)',
        'burgundy-hover': 'rgb(var(--accent-burgundy-hover-rgb) / <alpha-value>)',
        'swatch-arena': 'rgb(var(--swatch-arena-rgb) / <alpha-value>)',
        'swatch-camel': 'rgb(var(--swatch-camel-rgb) / <alpha-value>)',
        'swatch-terracota': 'rgb(var(--swatch-terracota-rgb) / <alpha-value>)',
        'swatch-taupe': 'rgb(var(--swatch-taupe-rgb) / <alpha-value>)',
        'swatch-espresso-warm': 'rgb(var(--swatch-espresso-warm-rgb) / <alpha-value>)',
        'swatch-rosa': 'rgb(var(--swatch-rosa-rgb) / <alpha-value>)',
        'swatch-lavanda': 'rgb(var(--swatch-lavanda-rgb) / <alpha-value>)',
        'swatch-azul': 'rgb(var(--swatch-azul-rgb) / <alpha-value>)',
        'swatch-salvia': 'rgb(var(--swatch-salvia-rgb) / <alpha-value>)',
        'swatch-durazno': 'rgb(var(--swatch-durazno-rgb) / <alpha-value>)',
      },
      fontFamily: {
        display: ['Cormorant Garamond', 'Playfair Display', 'serif'],
        serif: ['Cormorant Garamond', 'Playfair Display', 'serif'],
        script: ['Pinyon Script', 'cursive'],
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
      },
      perspective: {
        '1000': '1000px',
      },
      transformStyle: {
        '3d': 'preserve-3d',
      },
      backfaceVisibility: {
        'hidden': 'hidden',
      },
    },
  },
  plugins: [],
};
