const { colors } = require('tailwindcss/defaultTheme');

module.exports = {
  plugins: [],
  theme: {
    colors: {
      ...colors,
      sherlockBlue: '#053170'
    },
    extend: {}
  },
  variants: {
    opacity: ['group-hover']
  }
};
