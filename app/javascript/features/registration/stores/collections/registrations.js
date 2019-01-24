import { action } from 'mobx';
import { Collection } from 'lib/stores';
import { Registration } from '../models';

class Registrations extends Collection {
  static Model = Registration;

  constructor (config = {}) {
    const endpoints = {
      mutate: '/app/registrations',
    };

    super(Object.assign(config, { endpoints }));
  }

  @action.bound
  createRegistration ({ role, company }) {
    return this.create({
      role,
      company,
    });
  }
}

export default Registrations;
