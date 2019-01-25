import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import styles from './scoped_list.scss';

export default class ScopedList extends React.Component {
  static propTypes = {
    className: PropTypes.string,
    views: PropTypes.arrayOf(PropTypes.shape({
      title: PropTypes.string,
      tab: PropTypes.string,
      columns: PropTypes.array,
      data: PropTypes.array,
      seeAll: PropTypes.string,
    }))
  };

  state = {
    activeTab: 0
  };

  handleChangeActiveTab(activeTab) {
    this.setState({ activeTab });
  }

  render() {
    const { className, views } = this.props;
    const { activeTab } = this.state;

    const view = views[activeTab];

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.title}>{view.title}</div>
        <div className={styles.toggle}></div>
        <div className={styles.table}>
          Table
        </div>
        <div className={styles.seeAll}>
          See all
        </div>
      </div>
    )
  }
}
