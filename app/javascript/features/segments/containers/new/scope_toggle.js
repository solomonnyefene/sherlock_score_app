import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop, find, } from 'lodash';
import ReactSelect from 'react-select';

const OPTIONS = [
  { value: 'user', label: 'User Segment' },
  { value: 'account', label: 'Account Segment' },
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
      <ReactSelect
        value={find(OPTIONS, { value })}
        options={OPTIONS}
        onChange={({ value }) => onChange(value)}
      />
    );
  }
}

export default ScopeToggle;
