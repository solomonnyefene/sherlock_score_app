import { observable } from 'mobx';
import Products from './collections/products';
import Registrations from './collections/registrations';

class RegistrationsStores {
  @observable
  products = new Products({});
  @observable
  registrations = new Registrations({});
}

export default new RegistrationsStores();
