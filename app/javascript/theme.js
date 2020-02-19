const namedColors = {
  black15: '#ddd',
  congressBlue: '#043a93',
  grayMidnight: '#4d556a',
  lemon: '#f2e335',
  orangeWhite: '#fefeef',
  rangoonGreen: '#1c1b16',
  sherlockYellow: '#fce000',
  silverChalice: '#acacac',
  stormGray: '#707687',
  thunderbird: '#b12f17',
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
    lightText: namedColors.silverChalice,
    mutedText: namedColors.stormGray,
    planBackgrounds: [
      namedColors.congressBlue,
      namedColors.thunderbird,
      namedColors.rangoonGreen
    ]
  }
};
