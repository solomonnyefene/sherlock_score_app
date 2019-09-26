import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import { injectStores } from 'lib/stores';
import styles from './table_scoped.module.scss';
import TableScopedList from './table_scoped_list';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
export default class ScopedList extends React.Component {
  static propTypes = {
    className: PropTypes.string,
    views: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.string,
        tab: PropTypes.string,
        columns: PropTypes.array,
        data: PropTypes.array,
        seeAll: PropTypes.string
      })
    )
  };

  state = {
    activeTab: 0
  };

  handleChangeActiveTab = activeTab => {
    this.setState({ activeTab });
  };

  render() {
    const { className, title, subtitle, columns, data, listSize } = this.props;
    const views = [
      {
        title,
        subtitle,
        columns,
        data,
        listSize
      }
    ];

    const { activeTab } = this.state;
    const view = views[activeTab];

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.title}>{view.title}</div>
        <div className={styles.subtitle}>{view.subtitle}</div>
        <div className={styles.table}>
          <TableScopedList view={view} />
        </div>
      </div>
    );
  }
}
