import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop, find } from 'lodash';
import ReactSelect from 'react-select';
import cx from 'classnames';

import styles from 'features/score/components/global_filter.module.scss';

const OPTIONS = [
  { value: 'all', label: 'all users' },
  { value: 'some', label: 'only some users' },
];

@observer
class GlobalFilterHeader extends Component {
  static propTypes = {
    hasFilter: PropTypes.bool,
    onCreate: PropTypes.func,
    onDestroy: PropTypes.func,
  };

  static defaultProps = {
    hasFilter: false,
    onCreate: noop,
    onDestroy: noop,
  };

  _handleChange = ({ value }) => {
    const { onDestroy, onCreate } = this.props;

    value === 'all' ? onDestroy() : onCreate();
  };

  render () {
    const { onCreate, onDestroy, hasFilter } = this.props;
    const value = find(OPTIONS, { value: hasFilter ? 'some' : 'all' });
    const all = cx(styles.filterButton, styles.left, {
      [styles.selected]: !hasFilter
    });
    const some = cx(styles.filterButton, styles.left, {
      [styles.selected]: hasFilter
    });

    return (
      <div className={styles.container}>
        <span className={styles.header}>
          This score profile will include
        </span>
        <ReactSelect
          options={OPTIONS}
          onChange={this._handleChange}
          value={value}
        />
      </div>
    );
  }
}

export default GlobalFilterHeader;
