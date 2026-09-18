/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./js/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        offwhite: '#f9f9f7', // Consistent with CSS variable
        'news-bg': '#ffffff', // Card background
        'news-text': '#1a1a1a', // Main text
        'news-muted': '#777777', // Muted text for metadata
      },
      fontFamily: {
        serif: ['Playfair Display', 'Lora', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      gridTemplateColumns: {
        'bento': 'repeat(auto-fit, minmax(300px, 1fr))',
      },
      minWidth: {
        '24': '6rem', // For language selector dropdown
      }
    },
  },
  plugins: [],
}
