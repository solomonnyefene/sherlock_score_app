import { observable } from 'mobx';
import Activations from './collections/activations';

class ActivationsStore {
  @observable activation = new Activations({});
}

export default new ActivationsStore();
