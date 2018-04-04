import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './tabs.scss';
import ButtonGroup from 'components/core/button_group';
import StripeModal from 'modals/stripe_modal';
import Notice from 'components/core/notice';
import { post, put } from 'util/request_helpers';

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

const DEFAULT_ERROR = 'There was an error processing your payment information.  Please try again or contact customer support.';

const OPTIONS = [
  { key: 'monthly', name: 'Monthly' },
  { key: 'annual', name: 'Annually' },
];

const TILES = {
  monthly: [
    {
      key: 'sherlock',
      stripe_plan_id: 'sherlock_monthly',
      name: 'Sherlock',
      cost: '$599',
      period: 'month',
      features: [
        '10,000 active users',
        '3 scoring profiles',
        '20 seats',
        '20 custom populations',
        'Account based scoring'
      ]
    },
    {
      key: 'mycroft',
      stripe_plan_id: 'mycroft_monthly',
      name: 'Mycroft',
      cost: '$199',
      period: 'month',
      features: [
        '2,500 active users',
        '2 scoring profiles',
        '10 seats',
        '10 custom populations',
        'Account based scoring'
      ]
    },
    {
      key: 'watson',
      stripe_plan_id: 'watson_monthly',
      name: 'Watson',
      cost: '$129',
      period: 'month',
      features: [
        '1,000 active users',
        '1 scoring profiles',
        '3 seats',
        '3 custom populations',
        <span>&nbsp;</span>
      ]
    }
  ],
  annual: [
    {
      key: 'sherlock',
      stripe_plan_id: 'sherlock_annual',
      name: 'Sherlock',
      cost: '$4,788',
      period: 'year',
      features: [
        '10,000 active users',
        '3 scoring profiles',
        '20 seats',
        '20 custom populations',
        'Account based scoring'
      ]
    },
    {
      key: 'mycroft',
      stripe_plan_id: 'mycroft_annual',
      name: 'Mycroft',
      cost: '$1,788',
      period: 'year',
      features: [
        '2,500 active users',
        '2 scoring profiles',
        '10 seats',
        '10 custom populations',
        'Account based scoring'
      ]
    },
    {
      key: 'watson',
      stripe_plan_id: 'watson_annual',
      name: 'Watson',
      cost: '$1,188',
      period: 'year',
      features: [
        '1,000 active users',
        '1 scoring profiles',
        '3 seats',
        '3 custom populations',
        <span>&nbsp;</span>
      ]
    }
  ]
};

const mrr = {
  'watson_monthly': 129,
  'mycroft_monthly': 199,
  'sherlock_monthly': 599,
  'watson_annual': 99,
  'mycroft_annual': 149,
  'sherlock_annual': 399
}

class PlansTab extends Component {
  state = {
    selected: OPTIONS[0],
    showModal: false,
    planId: null
  };

  static contextTypes = {
    account: PropTypes.shape({
      id: PropTypes.number.isRequired
    }).isRequired,
    subscription: PropTypes.shape({
      status: PropTypes.string.isRequired
    }).isRequired
  };

  _upgradePlan (planId) {
    const { subscription: { status } } = this.context;

    if (status === 'trialing') {
      this._showModal(planId);
    } else {
      this._updateSubscription(planId);
    }
  }

  _createCustomer (cardToken) {
    const { account } = this.context;
    const params = {
      stripe_card_id: cardToken.id,
      last_four: cardToken.card.last4
    };

    return post(`/accounts/${account.id}/customer`, params);
  }

  _createSubscription () {
    const { planId } = this.state;
    const { account } = this.context;

    if (planId) {
      post(`/accounts/${account.id}/subscription`, { plan_id: planId }, ({ status }) => {
        if (status === 200) {
          this._renderSuccess('Account updated!')
          setTimeout(() => window.location.reload(), 1000); // :(
        } else {
          this._renderError();
        }
        this._hideModal();
      });
    }
  }

  _updateSubscription (planId) {
    const { account } = this.context;

    if (planId) {
      put(`/accounts/${account.id}/subscription`, { plan_id: planId }, ({ status }) => {
        status === 200 ? this._renderSuccess('Account updated!') : this._renderError();
        this._hideModal();

        analytics.track('Upgraded to paid', {
          "Plan name": planId,
          "MRR": mrr[planId]
        });
      });
    }
  }

  _showModal (planId) {
    this.setState({ showModal: true, planId });
  }

  _hideModal () {
    this.setState({ showModal: false, planId: null });
  }

  _handleSubmit (cardToken) {
    if (cardToken.error) {
      this._renderError();
    } else {
      this._createCustomer(cardToken).then(
        () => this._createSubscription(),
        () => this._renderError()
      );
    }
  }

  _renderSuccess (message) {
    this._notice.show(message, 'success');
  }

  _renderError (message = DEFAULT_ERROR) {
    this._notice.show(message, 'error');
  }

  _renderModal () {
    return (
      <StripeModal
        onClose={() => this._hideModal()}
        onSubmit={cardToken => this._handleSubmit(cardToken)}
      />
    );
  }

  _renderTile ({ name, cost, features, period, stripe_plan_id }) {
    return (
      <li key={name} className={styles.tile}>
        <p className={styles.planName}>{name}</p>
        <h2 className={styles.price}>{cost}</h2>
        <h2 className={styles.tiny}>per {period}</h2>
        <ul className={styles.features}>
          {features.map((feature, index) => (
            <li key={index} className={styles.feature}>{feature}</li>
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

  render () {
    const { selected, showModal } = this.state;
    const tiles = TILES[selected.key];

    return(
      <div className={styles.container}>
        <Notice ref={notice => this._notice = notice} />
        <div className={styles.center}>
          <div className={styles.buttonGroup}>
            <ButtonGroup
              type='toggle'
              buttonSize='medium'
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
    )
  }
}

export default PlansTab;
