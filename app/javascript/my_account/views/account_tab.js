import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Field from './field';
import Notice from 'components/core/notice';
import moment from 'moment';
import lookup from 'decorators/lookup';
import { numeric, humanize, titleize } from 'util/format';
import styles from './tabs.module.scss';
import api from 'api';

@lookup({
  id: 'account',
  loader: 'Loading...',
  path: ({ product }) => `/products/${product.id}/usage`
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
    }).isRequired
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired,
    account: PropTypes.shape({
      custom_segments_allowed: PropTypes.number
    }).isRequired
  };

  state = {
    name: ''
  };

  _updateProduct({ name }) {
    const { product } = this.props;

    api
      .put(`/products/${product.id}`, { name })
      .then(({ status, messages }) => {
        this._handleSave({ status, messages, name });
        this.setState({
          name
        });
      });
  }

  _handleSave({ status, messages, name }) {
    if (status && status !== 200) {
      this._onFailure({ messages });
    } else {
      this._onSuccess({ name });
    }
  }

  _onSuccess({ name }) {
    const { product } = this.props;

    product.set('name', name);
    this._notice.show('Your team name has been updated!', 'success');
  }

  _onFailure({ messages }) {
    this._notice.show(
      `There was an error saving your team name: ${messages.join(', ')}`,
      'error'
    );
  }

  _renderPlanInfo() {
    const { status, stripe_plan_id, trial_end } = this.context.subscription;

    if (status === 'trialing') {
      const days = moment(trial_end).diff(moment(), 'days');

      return `Trial (${Math.max(days, 0)} days remaining)`;
    }

    return titleize(humanize(stripe_plan_id));
  }

  _renderCategory(category, fields) {
    return (
      <div className={styles.category}>
        <h2 className={styles.header}>{category}</h2>
        <ul>{fields.map(this._renderField)}</ul>
      </div>
    );
  }

  _renderField(props) {
    return <Field {...props} />;
  }

  componentDidMount() {
    const { product } = this.props;
    this.setState({
      name: product.get('name') || 'N/A'
    });
  }

  render() {
    const {
      account: { custom_segments_allowed }
    } = this.context;
    const { product } = this.props;
    const {
      data: { account, usage }
    } = this.props.account;
    const { name } = this.state;
    const companyFields = [
      {
        key: 'team',
        field: 'Team name',
        value: name,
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
        value: this._renderPlanInfo()
      },
      {
        key: 'mau',
        field: 'Monthly active users',
        value: `${numeric(usage.monthly_active_users)} of ${numeric(
          usage.monthly_active_users_allowed
        )}`
      }
    ];

    return (
      <div className={styles.container}>
        <Notice ref={notice => (this._notice = notice)} />
        {this._renderCategory('Company', companyFields)}
        {this._renderCategory('Usage', usageFields)}
      </div>
    );
  }
}

export default AccountTab;
