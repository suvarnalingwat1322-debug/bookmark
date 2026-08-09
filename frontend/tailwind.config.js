module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        midnight: '#050816',
        cosmic: '#2b0253',
        neon: '#7c3aed',
        cyan: '#22d3ee'
      },
      boxShadow: {
        glow: '0 20px 60px rgba(124, 58, 237, 0.25)'
      }
    }
  },
  plugins: []
};
