import { observable } from 'mobx';
import Traits from './collections/traits';

class TraitsStore {
  @observable
  traits = new Traits({});
}

export default new TraitsStore();
