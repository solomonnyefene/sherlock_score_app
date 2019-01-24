import { action } from 'mobx';
import { Collection } from 'lib/stores';
import currentProductStore from 'features/current_product/store';

import { Product } from '../models';

class Products extends Collection {
  static Model = Product;

  constructor (config = {}) {
    const endpoints = {
      mutate: '/app/products',
    };

    super(Object.assign(config, { endpoints }));
  }

  @action.bound
  updateProduct ({ timezone }) {
    return this.update(currentProductStore.id, { timezone });
  }
}

export default Products;
