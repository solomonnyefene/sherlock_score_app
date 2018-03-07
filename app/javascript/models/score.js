import BaseModel from 'models/base_model';
import ScoreConfig from 'models/score_config';

// @example
//   new Score({
//     product_id: 1,
//     config: {
//       lookback: 604800000,
//       event_weights: [
//         {
//           weight: 1,
//           filter: {
//             type: 'event',
//             event: 'visited site',
//             dateRange: {
//               type: 'preset',
//               preset: 'ever'
//             }
//           }
//         }
//       ]
//     }
//   }, { product: new Product({ ... }) });
const Score = BaseModel.extend({
  urlRoot () {
    return `/products/${this.get('product_id')}/scores`;
  },

  initialize (attributes = {}, options = {}) {
    this._product = (options.product || (this.collection || {})._product);
    let config = attributes.config;

    if (!this._product) {
      throw new Error('Product required to instantiate a Score');
    }

    if (!(attributes.config instanceof ScoreConfig)) {
      config = new ScoreConfig(attributes.config, { product: this._product });
    }

    this.set({ config });
  },

  parse (response) {
    if (this._product) {
      response.config = new ScoreConfig(response.config, { product: this._product });
    }

    return response;
  },

  getConfig () {
    return this.get('config');
  },

  toJSON () {
    const product_id = this.get('product_id');
    const config = this.getConfig().toJSON();

    return { product_id, config };
  },
}, {
  collectionOptions (product) {
    return {
      url: `/products/${product.id}/scores`
    };
  }
});

export default Score;
