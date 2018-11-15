import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import { noop } from 'lodash';
import cx from 'classnames';
import MaterialIcon from 'material-icons-react';

import styles from './event_list.scss';

@observer
class Event extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    weighted: PropTypes.bool,
    onClick: PropTypes.func,
    disabled: PropTypes.bool,
  };

  static defaultProps = {
    onClick: noop,
    weighted: false,
    disabled: false,
  };

  render () {
    const { name, weighted, onClick, disabled } = this.props;

    return (
      <li
        className={cx(styles.item, { [styles.weighted]: weighted, [styles.disabled]: !weighted && disabled })}
        onClick={!weighted && disabled ? noop : onClick}
      >
        <MaterialIcon
          size={14}
          color={weighted && '#5ec29f'}
          icon={weighted ? 'check' : 'add'}
        />
        {name}
      </li>
    );
  }
}

export default Event;
