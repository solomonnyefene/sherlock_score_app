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
  };

  static defaultProps = {
    onClick: noop,
    weighted: false,
  };

  render () {
    const { name, weighted, onClick } = this.props;

    return (
      <li
        className={cx(styles.item, { [styles.weighted]: weighted })}
        onClick={onClick}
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
