const namedColors = {
  black15: '#ddd',
  grayMidnight: '#4d556a',
  lemon: '#f2e335',
  silverChalice: '#acacac',
  white: '#fff'
};

// Public: An object that contains the theme defaults for all
//         styling across Sherlock.
//
// Returns Object
export default {
  colors: {
    accent: namedColors.lemon,
    borderColor: namedColors.black15,
    contentBackground: namedColors.white,
    darkText: namedColors.grayMidnight,
    lightText: namedColors.silverChalice
  }
};
