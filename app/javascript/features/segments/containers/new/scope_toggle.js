import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'lodash';
import Select from 'components/core/select';

const OPTIONS = [
  { key: 'user', name: 'User Segment' },
  { key: 'account', name: 'Account Segment' },
];

class ScopeToggle extends Component {
  static propTypes = {
    onChange: PropTypes.func,
    value: PropTypes.string.isRequired,
  };

  static defaultProps = {
    onChange: noop,
  };

  // TODO: Remove context once stores implemented
  static contextTypes = {
    subscription: PropTypes.shape({
      stripe_plan_id: PropTypes.string,
    }).isRequired
  };

  // TODO: Remove context once stores implemented, push logic into view model
  _disallowAccountSegments () {
    const { subscription: { stripe_plan_id } } = this.context;
    const plansWithoutAccess = ['watson_monthly', 'watson_annual'];

    return plansWithoutAccess.includes(stripe_plan_id);
  }

  render () {
    const { value, onChange } = this.props;

    if (this._disallowAccountSegments()) {
      return null;
    }

    return (
      <Select
        value={value}
        options={OPTIONS}
        onChange={({ key }) => onChange(key)}
      />
    );
  }
}

export default ScopeToggle;
