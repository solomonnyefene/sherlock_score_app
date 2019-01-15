import { observable } from 'mobx';
import Registrations from './collections/registrations';

class RegistrationsStore {
  @observable registrations = new Registrations({});
}

export default new RegistrationsStore();
