/**
 * Unified design system - Royal Yellow + Deep Red (Tamil Nadu).
 *
 * Existing screens were written with Tailwind's stock colour names
 * (teal, blue, amber, gray...). Instead of editing thousands of class names,
 * those names are re-pointed to the Unified palette here, so the whole app
 * changes at once and stays consistent.
 */

// Royal yellow (gold)
const brand = {
  50: '#FFFAE6', 100: '#FFF1B8', 200: '#FFE680', 300: '#FFD84D', 400: '#FFC81F',
  500: '#F5B800', 600: '#D69A00', 700: '#A87400', 800: '#7A5400', 900: '#4D3500', 950: '#2E2000',
};
// Deep red
const crimson = {
  50: '#FDEEF0', 100: '#FAD3D8', 200: '#F2A3AD', 300: '#E4697A', 400: '#CF3A4F',
  500: '#B01E2F', 600: '#8F1524', 700: '#740F1D', 800: '#570B16', 900: '#3A070F', 950: '#240409',
};
// "primary": red on light surfaces, yellow where it sits on dark surfaces (300/400)
const primary = {
  50: crimson[50], 100: crimson[100], 200: crimson[200], 300: brand[300], 400: brand[400],
  500: crimson[500], 600: crimson[600], 700: crimson[700], 800: crimson[800], 900: crimson[900], 950: crimson[950],
};
// Warm neutral (replaces cold slate / gray)
const ink = {
  50: '#FBF8F3', 100: '#F4EFE7', 200: '#E8E0D3', 300: '#D5CABA', 400: '#A89C8A',
  500: '#7C7061', 600: '#5C5246', 700: '#3E3631', 800: '#2A2321', 900: '#1B1615', 950: '#120E0D',
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './**/*.{ts,tsx}', '!./node_modules/**', '!./dist/**', '!./android/**'],
  theme: {
    extend: {
      colors: {
        brand, crimson, primary, ink,
        // stock names re-pointed to the palette
        teal: primary, cyan: brand, sky: primary, blue: primary,
        indigo: primary, violet: primary, purple: primary,
        pink: crimson, rose: crimson, fuchsia: crimson,
        amber: brand, yellow: brand, orange: brand,
        gray: ink, slate: ink, zinc: ink, neutral: ink,
      },
      boxShadow: {
        brand: '0 10px 30px -10px rgba(245,184,0,.55)',
        crimson: '0 10px 30px -10px rgba(143,21,36,.45)',
      },
    },
  },
  plugins: [],
};
