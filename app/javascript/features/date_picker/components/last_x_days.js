import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { toInteger, } from 'lodash';

const propTypes = {
  value: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  classes: PropTypes.shape({
    input: PropTypes.string.isRequired,
    marginLeft: PropTypes.string.isRequired,
  }).isRequired,
};

@observer
class LastXDays extends Component {
  static propTypes = propTypes;

  handleChange = ({ target: { value, }, }) => {
    const { onChange, } = this.props;

    onChange(toInteger(value));
  };

  render() {
    const { value, disabled, classes, } = this.props;

    return (
      <div>
        <input
          disabled={disabled}
          type="number"
          min="1"
          onChange={this.handleChange}
          value={value}
          className={classes.input}
        />
        <span className={classes.marginLeft}>days</span>
      </div>
    );
  }
}

export default LastXDays;
