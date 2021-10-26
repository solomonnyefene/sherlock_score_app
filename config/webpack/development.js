process.env.NODE_ENV = process.env.NODE_ENV || 'development';
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const environment = require('./environment');
const path = require('path');
environment.plugins.append('CleanWebpackPlugin', new CleanWebpackPlugin());
module.exports = environment.toWebpackConfig();
