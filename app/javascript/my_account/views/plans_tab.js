import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './tabs.module.scss';
import ButtonGroup from 'components/core/button_group';
import StripeModal from 'modals/stripe_modal';
import Notice from 'components/core/notice';
import { fetchPlans } from '../../lib/plans';
import api from 'api';

/**
 * For new accounts that don't have card information on file, selecting a plan
 * needs to prompt for their card information.  This we send to Stripe directly,
 * and Stripe returns to us a token signifying their card (`stripe_card_id`).
 * We can then send this card token to our server, where we will create a
 * customer with Stripe. Stripe, in turn, returns a customer ID
 * (`stripe_customer_id`) that we can use to create a subscription with Stripe.
 * Once created, we also store the subscription ID (`stripe_subscription_id`)
 * as well as the subscription item id (`stripe_subscription_item_id`), which
 * refers to the plan (`stripe_plan_id`).
 *
 * For existing accounts, we only need update the subscription item to the new
 * plan ID (`stripe_plan_id`).
 **/

const DEFAULT_ERROR =
  'There was an error processing your payment information. Please try again or contact customer support.';

const OPTIONS = [
  { key: 'monthly', name: 'Monthly' },
  { key: 'annual', name: 'Annually' }
];

const mrr = {
  watson_monthly: 129,
  mycroft_monthly: 199,
  sherlock_monthly: 599,
  watson_annual: 99,
  mycroft_annual: 149,
  sherlock_annual: 399
};

class PlansTab extends Component {
  state = {
    selected: OPTIONS[0],
    showModal: false,
    planId: null,
    plans: { annual: [], monthly: [] }
  };

  static contextTypes = {
    account: PropTypes.shape({
      id: PropTypes.number.isRequired
    }).isRequired,
    subscription: PropTypes.shape({
      status: PropTypes.string.isRequired
    }).isRequired
  };

  componentDidMount() {
    this._fetchPlans();
  }

  _fetchPlans = async () => {
    const plans = await fetchPlans();
    this.setState({ plans });
  };

  _upgradePlan(planId) {
    const {
      subscription: { status }
    } = this.context;

    if (status === 'trialing') {
      this._showModal(planId);
    } else {
      this._updateSubscription(planId);
    }
  }

  _createCustomer(cardToken) {
    const { account } = this.context;
    const params = {
      stripe_card_id: cardToken.id,
      last_four: cardToken.card.last4
    };

    return api.post(`/accounts/${account.id}/customer`, params);
  }

  _createSubscription(coupon) {
    const { planId } = this.state;
    const { account } = this.context;

    if (planId) {
      api
        .post(`/accounts/${account.id}/subscription`, {
          plan_id: planId,
          coupon: coupon
        })
        .then(({ status }) => {
          if (status === 200) {
            analytics.track('Upgraded to paid', {
              'Plan name': planId,
              MRR: mrr[planId]
            });
            this._renderSuccess('Account updated!');
            setTimeout(() => window.location.reload(), 1000); // :(
          } else {
            this._renderError();
          }
          this._hideModal();
        });
    }
  }

  _updateSubscription(planId) {
    const { account } = this.context;

    if (planId) {
      api
        .put(`/accounts/${account.id}/subscription`, {
          plan_id: planId
        })
        .then(({ status }) => {
          status === 200
            ? this._renderSuccess('Account updated!')
            : this._renderError();
          this._hideModal();
        });
    }
  }

  _showModal(planId) {
    this.setState({ showModal: true, planId });
  }

  _hideModal() {
    this.setState({ showModal: false, planId: null });
  }

  _handleSubmit(cardToken, coupon) {
    if (cardToken.error) {
      this._renderError();
    } else {
      this._createCustomer(cardToken).then(
        () => this._createSubscription(coupon),
        () => this._renderError()
      );
    }
  }

  _renderSuccess(message) {
    this._notice.show(message, 'success');
  }

  _renderError(message = DEFAULT_ERROR) {
    this._notice.show(message, 'error');
  }

  _renderModal() {
    return (
      <StripeModal
        onClose={() => this._hideModal()}
        onSubmit={(cardToken, coupon) => this._handleSubmit(cardToken, coupon)}
      />
    );
  }

  _renderTile({ name, cost, features, period, stripe_plan_id }) {
    return (
      <li key={name} className={styles.tile}>
        <p className={styles.planName}>{name}</p>
        <h2 className={styles.price}>{cost}</h2>
        <h2 className={styles.tiny}>per {period}</h2>
        <ul className={styles.features}>
          {features.map((feature, index) => (
            <li key={index} className={styles.feature}>
              {feature}
            </li>
          ))}
          <li>
            <button
              className={styles.primaryButton}
              onClick={() => this._upgradePlan(stripe_plan_id)}
            >
              Choose plan
            </button>
          </li>
        </ul>
      </li>
    );
  }

  render() {
    const { plans, selected, showModal } = this.state;
    const tiles = plans[selected.key];

    return (
      <div className={styles.container}>
        <Notice ref={notice => (this._notice = notice)} />
        <div className={styles.center}>
          <div className={styles.buttonGroup}>
            <ButtonGroup
              type="toggle"
              buttonSize="medium"
              options={OPTIONS}
              selected={selected.key}
              onClick={newValue => this.setState({ selected: newValue })}
            />
          </div>
          <ul className={styles.tiles}>
            {tiles.map(tile => this._renderTile(tile))}
          </ul>
        </div>
        {showModal && this._renderModal()}
      </div>
    );
  }
}

export default PlansTab;
