const babelrc = require('../../babel.config.js');
const context = require('path').resolve(__dirname, '../../app/javascript');
const fs = require('fs');

module.exports = ({ config }) => {
  const folders = fs.readdirSync(context);
  const foldersFilter = folders.filter(_folder => !_folder.match(/.js/));

  const alias = foldersFilter.reduce((_alias, _folder) => {
    _alias[_folder] = `${context}/${_folder}`;
    return _alias;
  }, {});

  config.resolve.alias = {
    ...config.resolve.alias,
    ...alias,
    api: require('path').resolve(context, 'api.js'),
  };

  config.module.rules[0].use[0].options = {
    babelrc: false,
    cacheDirectory: true,
    ...babelrc
  };

  config.module.rules.push({
    test: /\.module.scss$/,
    use: [
      {
        loader: require.resolve('style-loader')
      },
      {
        loader: require.resolve('css-loader'),
        options: {
          modules: true
        }
      },
      {
        loader: require.resolve('sass-loader')
      }
    ],
    include: context
  });

  return config;
};
