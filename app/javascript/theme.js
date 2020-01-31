const namedColors = {
  black15: '#ddd',
  grayMidnight: '#4d556a',
  lemon: '#f2e335',
  orangeWhite: '#fefeef',
  sherlockYellow: '#fce000',
  silverChalice: '#acacac',
  whisper: '#f9f9fc',
  white: '#fff'
};

// Public: An object that contains the theme defaults for all
//         styling across Sherlock.
//
// Returns Object
export default {
  colors: {
    accent: namedColors.lemon,
    accentBackground: namedColors.sherlockYellow,
    alternateContentBackground: namedColors.orangeWhite,
    borderColor: namedColors.black15,
    contentBackground: namedColors.white,
    darkText: namedColors.grayMidnight,
    inactiveBackground: namedColors.whisper,
    invertedText: namedColors.white,
    lightText: namedColors.silverChalice
  }
};
