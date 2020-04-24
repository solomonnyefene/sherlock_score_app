const { colors } = require('tailwindcss/defaultTheme');

module.exports = {
  plugins: [],
  theme: {
    backgroundColor: (theme) => ({
      ...theme('colors'),
      'black-transparent': 'rgba(0, 0, 0, 0.5)',
    }),
    colors: {
      ...colors,
      sherlockBlue: '#053170',
    },
    extend: {},
  },
  variants: {
    backgroundColor: ['hover', 'active'],
    display: ['hover', 'group-hover'],
    opacity: ['group-hover'],
  },
};
