import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Field from './field';
import Notice from 'components/core/notice';
import moment from 'moment';
import lookup from 'decorators/lookup';
import BackboneConnections from 'higher_orders/backbone_connections';
import { numeric, pluralize } from 'util/format';
import { put } from 'util/request_helpers';
import styles from './tabs.scss';

@lookup({
  id: 'account',
  loader: 'Loading...',
  path: ({ product }) => `/products/${product.id}/usage`
})
@lookup({
  id: 'subscription',
  loader: 'Loading...',
  path: ({ product }) => `/accounts/${product.get('account_id')}/subscription`
})
class AccountTab extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    usage: PropTypes.shape({
      monthly_active_users: PropTypes.number.isRequired,
      monthly_active_users_allowed: PropTypes.number.isRequired,
      scoring_profiles: PropTypes.number.isRequired,
      scoring_profiles_allowed: PropTypes.number.isRequired,
      seats: PropTypes.number.isRequired,
      seats_allowed: PropTypes.number.isRequired,
      custom_segments: PropTypes.number.isRequired,
      custom_segments_allowed: PropTypes.number.isRequired
    }).isRequired,
    subscription: PropTypes.shape({
      name: PropTypes.string,
      status: PropTypes.string,
      trial_end: PropTypes.string
    }).isRequired
  };

  _updateProduct ({ name }) {
    const { product } = this.props;

    put(`/products/${product.id}`, { name }, ({ status, messages }) => {
      this._handleSave({ status, messages, name });
    });
  }

  _handleSave ({ status, messages, name }) {
    if (status && status !== 200) {
      this._onFailure({ messages });
    } else {
      this._onSuccess({ name });
    }
  }

  _onSuccess ({ name }) {
    const { product } = this.props;

    product.set('name', name);
    this._notice.show('Your team name has been updated!', 'success');
  }

  _onFailure ({ messages }) {
    this._notice.show(
      `There was an error saving your team name: ${messages.join(', ')}`,
    'error');
  }

  _renderPlanInfo ({ name, status, trial_end }) {
    if (status !== 'trialing') {
      return name;
    }

    const prefix = 'Trial';
    const unit = 'day';
    const days = moment(trial_end).diff(moment(), unit);
    const suffix = days >= 0 ? `(${days} ${pluralize(days, unit)} remaining)` : '(Trial period has elapsed)';

    return `${prefix} ${name} ${suffix}`;
  }

  _renderCategory (category, fields) {
    return (
      <div className={styles.category}>
        <h2 className={styles.header}>{category}</h2>
        <ul>{fields.map(this._renderField)}</ul>
      </div>
    );
  }

  _renderField (props) {
    return <Field {...props} />;
  }

  render () {
    const { product } = this.props;
    const { data: { account, usage } } = this.props.account;
    const { data: { subscription } } = this.props.subscription;

    const companyFields = [
      {
        key: 'team',
        field: 'Team name',
        value: product.get('name') || 'N/A',
        isEditable: true,
        onSave: name => this._updateProduct({ name })
      },
      {
        key: 'owner',
        field: 'Account owners',
        value: product.get('owners').join(', ')
      },
      {
        key: 'created_at',
        field: 'Sign up date',
        value: moment(product.get('created_at')).format('ll')
      }
    ];
    const usageFields = [
      {
        key: 'plan',
        field: 'Current plan',
        value: this._renderPlanInfo(subscription)
      },
      {
        key: 'mau',
        field: 'Monthly active users',
        value: `${numeric(usage.monthly_active_users)} of ${numeric(usage.monthly_active_users_allowed)}`
      },
      {
        key: 'profiles',
        field: 'Scoring profiles',
        value: `${usage.scoring_profiles} of ${usage.scoring_profiles_allowed}`
      },
      {
        key: 'seats',
        field: 'Seats',
        value: `${usage.seats} of ${usage.seats_allowed}`
      },
      {
        key: 'segments',
        field: 'Custom segments',
        value: `${usage.custom_segments} of ${usage.custom_segments_allowed}`
      }
    ];

    return(
      <div className={styles.container}>
        <Notice ref={notice => this._notice = notice} />
        {this._renderCategory('Company', companyFields)}
        {this._renderCategory('Usage', usageFields)}
      </div>
    )
  }
}

export default BackboneConnections([
  { propName: 'product', props: ['name'] }
], AccountTab);
