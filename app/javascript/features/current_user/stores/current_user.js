import { observable, action, } from 'mobx';

import api from 'api';
import { currentProductStore, } from 'features/stores';

const ENDPOINTS = {
  load: 'users/current',
};

/**
 * Current User Store
 */
class UserStore {
  isInitialized = false;

  name = '';
  email = '';
  role = '';
  accountId = '';

  @observable authorizations;
  @observable paywalled;

  @observable syncing = false;
  @observable error = '';

  initialize({ onAuthFailure, onPaywalled, }) {
    if (this.isInitialized) {
      return;
    }

    this.load().catch((error) => {
      if (error.message === 'paywalled') {
        onPaywalled();
      } else {
        onAuthFailure(error);
      }
    });

    this.isInitialized = true;
  }

  onInject(props) {
    this.initialize(props);
  }

  @action
  load() {
    this.syncing = true;
    return api.get(ENDPOINTS.load)
      .then(this.userSuccess, this.userError);
  }

  @action
  userSuccess = (data) => {
    api.defaults.headers.common['X-User-Email'] = data.email;
    api.defaults.headers.common['X-User-Token'] = data.authentication_token;

    this.id = data.id;
    this.email = data.email;
    this.name = data.name;
    this.role = data.role;
    this.syncing = false;
    this.paywalled = data.paywalled;
    this.stripeCustomerId = data.stripe_customer_id;
    this.stripeProductId = data.stripe_product_id;
    this.accountId = data.account_id;
    currentProductStore.setId(data.product_id);

    if (data.paywalled) {
      return Promise.reject(new Error('paywalled'));
    }

    return Promise.resolve();
  };

  @action
  userError = (error) => {
    this.error = String(error);
    this.syncing = false;

    return Promise.reject(error);
  };
}

export { UserStore, };
export default new UserStore();
