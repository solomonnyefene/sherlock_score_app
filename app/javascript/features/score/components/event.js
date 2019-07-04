import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, } from 'mobx-react';
import { noop } from 'lodash';
import cx from 'classnames';
import MaterialIcon from 'material-icons-react';
import ReactTooltip from 'react-tooltip';
import numeral from 'numeral';

import styles from './event_list.module.scss';
import { numeric } from 'util/format';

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
    const {
      name,
      count,
      weighted,
      onClick,
      disabled
    } = this.props;

    return (
      <li
        className={cx(styles.item, { [styles.weighted]: weighted, [styles.disabled]: !weighted && disabled })}
        onClick={!weighted && disabled ? noop : onClick}
      >
        <div className={styles.content}>
          <MaterialIcon
            size={14}
            color={weighted && '#033793'}
            icon={weighted ? 'check' : 'add'}
          />
          {name}
          <div 
            data-tip
            data-for={name}
            className={cx(styles.badge, { [styles.weighted]: weighted })}
          >
            { numeral(count).format('0a') }
          </div>
          <ReactTooltip
            id={name}
            effect="solid"
            place="bottom"
          >
            <strong>Number of events ever: </strong>
            { numeric(count) }
          </ReactTooltip>
        </div>
      </li>
    );
  }
}

export default Event;
