import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { toInteger, } from 'lodash';

const propTypes = {
  start: PropTypes.number.isRequired,
  end: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

@observer
class RollingInterval extends Component {
  static propTypes = propTypes;

  handleChange = name => ({ target: { value, }, }) => {
    const { onChange, } = this.props;

    onChange(name, Math.max(toInteger(value), 0));
  };

  render() {
    const { start, end, disabled, } = this.props;

    return (
      <div>
        <input
          disabled={disabled}
          type="number"
          min="0"
          onChange={this.handleChange('end')}
          value={end}
        />
        <span>to</span>
        <input
          disabled={disabled}
          type="number"
          min="1"
          onChange={this.handleChange('start')}
          value={start}
        />
        <span>days ago</span>
      </div>
    );
  }
}

export default RollingInterval;
