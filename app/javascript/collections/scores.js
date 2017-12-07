import Backbone from 'backbone';
import BaseCollection from './base_collection';
import Score from 'models/score';

const Scores = BaseCollection.extend({
  model: Score,

  url () {
    return `/products/${this._product.id}/scores`;
  },

  initialize (models = [], options = {}) {
    if (!options.product) {
      throw new Error('Product required to instantiate a collection of Scores');
    }

    this._product = options.product;
  }
});

export default Scores;

