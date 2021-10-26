process.env.NODE_ENV = process.env.NODE_ENV || 'development';
const CleanWebpackPlugin = require('clean-webpack-plugin');
const environment = require('./environment');
environment.plugins.append(
  'CleanWebpackPlugin',
  new CleanWebpackPlugin(['packs'], {
    root: path.resolve(__dirname, '../../public'),
    verbose: true,
  })
);
module.exports = environment.toWebpackConfig();
