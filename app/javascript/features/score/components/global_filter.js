import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { noop } from 'lodash';
import cx from 'classnames';
import EditFilter from 'views/filters/edit';
import Notice from 'components/core/notice';
import FilterOptions from 'views/filters/filter_options';

import styles from 'features/score/components/global_filter.module.scss';

@observer
class GlobalFilter extends Component {
  static propTypes = {
    createFilter: PropTypes.func,
    destroyFilter: PropTypes.func,
    onChange: PropTypes.func,
    error: PropTypes.string,
    hasFilter: PropTypes.bool,
    loading: PropTypes.bool
  };

  static defaultProps = {
    createFilter: noop,
    destroyFilter: noop,
    onChange: noop,
    error: '',
    hasFilter: false,
    loading: false
  };

  _renderChoice({ text, handler, isSelected, customStyles }) {
    const classNames = cx(styles.filterButton, customStyles, {
      [styles.selected]: isSelected
    });

    return (
      <a className={classNames} onClick={handler}>
        {text}
      </a>
    );
  }

  render() {
    const {
      createFilter,
      destroyFilter,
      filter,
      onChange,
      loading,
      hasFilter,
      error
    } = this.props;
    const all = cx(styles.filterButton, styles.left, {
      [styles.selected]: !hasFilter
    });
    const some = cx(styles.filterButton, styles.left, {
      [styles.selected]: hasFilter
    });

    if (loading) {
      return <p>Loading...</p>;
    }

    return (
      <div className={styles.container}>
        {hasFilter && !!error && <Notice type="error" message={error} />}
        <h2 className={styles.header}>
          Who should be included in this scoring profile?
        </h2>
        <a className={all} onClick={destroyFilter}>
          All users
        </a>
        <a className={some} onClick={createFilter}>
          Only some users
        </a>
        {hasFilter && (
          <EditFilter
            editable
            previewBeforeSaving
            filter={filter}
            scopable={false}
            descText="Score profile will only include users who meet ALL of the following:"
            onChange={onChange}
            options={FilterOptions.GLOBAL_FILTER}
          />
        )}
      </div>
    );
  }
}

export default GlobalFilter;
