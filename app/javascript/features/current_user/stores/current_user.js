import { observable, action } from 'mobx';

import api from 'api';
import { currentProductStore } from 'features/stores';

const ENDPOINTS = {
  load: '/me'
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

  @observable
  authorizations;
  @observable
  paywalled;

  @observable
  syncing = false;
  @observable
  error = '';

  initialize({ onAuthFailure, onPaywalled }) {
    if (this.isInitialized) {
      return;
    }

    this.load().catch(error => {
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
    return api.get(ENDPOINTS.load).then(this.userSuccess, this.userError);
  }

  @action
  userSuccess = ({ data: { currentUser, currentPlan } }) => {
    api.defaults.headers.common['X-User-Email'] = currentUser.email;
    api.defaults.headers.common['X-User-Token'] =
      currentUser.authentication_token;

    this.id = currentUser.id;
    this.email = currentUser.email;
    this.name = currentUser.name;
    this.role = currentUser.role;
    this.syncing = false;
    this.paywalled = currentUser.paywalled;
    this.stripeCustomerId = currentUser.stripe_customer_id;
    this.stripeProductId = currentUser.stripe_product_id;
    this.accountId = currentUser.account_id;
    this.currentPlan = currentPlan;
    currentProductStore.setId(currentUser.product_id);

    if (currentUser.paywalled) {
      return Promise.reject(new Error('paywalled'));
    }

    return Promise.resolve(this);
  };

  @action
  userError = error => {
    this.error = String(error);
    this.syncing = false;

    return Promise.reject(error);
  };
}

export { UserStore };
export default new UserStore();
