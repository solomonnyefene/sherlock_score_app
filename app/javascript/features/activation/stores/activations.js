import { observable } from 'mobx';
import Activations from './collections/activations';

class ActivationsStore {
  @observable
  activations = new Activations({});
}

export default new ActivationsStore();
