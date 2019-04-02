const { environment } = require('@rails/webpacker');
const webpack = require('webpack');
const merge = require('webpack-merge');
const dotenv = require('dotenv');

const dotenvFiles = [
  '.env'
];

dotenvFiles.forEach(path => dotenv.config({ path }));

environment.plugins.prepend(
  'Provide',
  new webpack.ProvidePlugin({
    $: 'jquery',
    jQuery: 'jquery',
    jquery: 'jquery',
  })
);

environment.plugins.append(
  'Environment',
  new webpack.EnvironmentPlugin(
    JSON.parse(JSON.stringify(process.env))
  )
);

const myCssLoaderOptions = {
  modules: true,
  sourceMap: true,
  localIdentName: '[folder]__[local]___[hash:base64:5]'
};

const CSSLoader = environment.loaders.get('sass').use.find(el => el.loader === 'css-loader');

CSSLoader.options = merge(CSSLoader.options, myCssLoaderOptions);


module.exports = environment;
