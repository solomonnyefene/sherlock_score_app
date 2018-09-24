import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { toInteger, } from 'lodash';

const propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
};

@observer
class RollingDate extends Component {
  static propTypes = propTypes;

  handleChange = ({ target: { value, }, }) => {
    const { onChange, } = this.props;

    onChange(Math.max(toInteger(value), 0));
  };

  render() {
    const { value, disabled, } = this.props;

    return (
      <div>
        <input
          disabled={disabled}
          type="number"
          min="0"
          onChange={this.handleChange}
          value={value}
        />
        <span>days ago</span>
      </div>
    );
  }
}

export default RollingDate;
