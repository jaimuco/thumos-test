/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        fire: { red: '#C41E1E', orange: '#E8652B' },
        dark: { DEFAULT: '#111111', 2: '#1A1A1A', 3: '#222222' },
        cream: '#F5F0E8',
        gold: '#D4A843',
        stage: {
          prospect: '#6B7280',
          outreach: '#E8652B',
          sampling: '#D4A843',
          negotiation: '#2D8CFF',
          onboarded: '#22B573',
          active: '#1ABC9C',
          lapsed: '#E67E22',
          lost: '#9B59B6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
