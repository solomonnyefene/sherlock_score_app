import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { pluralize, } from 'util/format';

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

    onChange(value);
  };

  render() {
    const { value, disabled, } = this.props;

    return (
      <div>
        <input
          disabled={disabled}
          type="number"
          min="1"
          onChange={this.handleChange}
          value={`${value}`}
        />
        <span>{pluralize(value, 'day')} ago</span>
      </div>
    );
  }
}

export default RollingDate;
