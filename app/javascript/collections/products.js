import BaseCollection from './base_collection';
import Product from 'models/product';

const Products = BaseCollection.extend({
  model: Product,
  url: '/products'
});

export default Products;
