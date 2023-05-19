import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { pluralize } from 'util/format';

const propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired
};

@observer
class LastXDays extends Component {
  static propTypes = propTypes;

  handleChange = ({ target: { value } }) => {
    const { onChange } = this.props;

    onChange(value);
  };

  render() {
    const { value, disabled } = this.props;

    return (
      <div>
        <input
          data-testid="input"
          disabled={disabled}
          type="number"
          onChange={this.handleChange}
          value={`${value}`}
        />
        <span>{pluralize(value, 'day')}</span>
      </div>
    );
  }
}

export default LastXDays;
