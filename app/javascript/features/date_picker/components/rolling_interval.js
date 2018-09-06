import React, { Component, } from 'react';
import PropTypes from 'prop-types';
import { observer, } from 'mobx-react';
import { toInteger, } from 'lodash';

const propTypes = {
  start: PropTypes.number.isRequired,
  end: PropTypes.number.isRequired,
  onChange: PropTypes.func.isRequired,
  disabled: PropTypes.bool.isRequired,
  classes: PropTypes.shape({
    input: PropTypes.string.isRequired,
    marginLeft: PropTypes.string.isRequired,
    marginBoth: PropTypes.string.isRequired,
    marginRight: PropTypes.string.isRequired,
  }).isRequired,
};

@observer
class RollingInterval extends Component {
  static propTypes = propTypes;

  handleChange = name => ({ target: { value, }, }) => {
    const { onChange, } = this.props;

    onChange(name, Math.max(toInteger(value), 0));
  };

  render() {
    const {
      start,
      end,
      disabled,
      classes,
    } = this.props;

    return (
      <div>
        <span className={classes.marginRight}>from</span>
        <input
          disabled={disabled}
          type="number"
          min="0"
          onChange={this.handleChange('end')}
          value={end}
          className={classes.input}
        />
        <span className={classes.marginBoth}>to</span>
        <input
          disabled={disabled}
          type="number"
          min="1"
          onChange={this.handleChange('start')}
          value={start}
          className={classes.input}
        />
        <span className={classes.marginLeft}>days ago</span>
      </div>
    );
  }
}

export default RollingInterval;
