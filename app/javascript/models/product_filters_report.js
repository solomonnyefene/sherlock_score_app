import BaseModel from './base_model';

const ProductFiltersReport = BaseModel.extend({
  urlRoot () {
    return `/app/product_filters/${this.get('product_filter_id')}/product_filters_reports`;
  }
});

export default ProductFiltersReport;
