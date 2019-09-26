import { set, action } from 'mobx';
import PersistedModel from 'lib/stores/persisted_model';

class Product extends PersistedModel {
  constructor(props) {
    super(props);
  }

  @action
  set(body) {
    set(this, body);
  }
}

export default Product;
