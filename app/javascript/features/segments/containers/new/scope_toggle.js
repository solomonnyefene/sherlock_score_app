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

  render () {
    const { value, onChange } = this.props;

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
