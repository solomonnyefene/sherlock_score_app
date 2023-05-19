import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { Link } from 'react-router-dom';

import { injectStores } from 'lib/stores';
import styles from './scoped_list.module.scss';
import ScopedListView from './scoped_list_view';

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
    const { className, views, scoresStore } = this.props;
    const scoreId = scoresStore.currentScoreId;
    const { activeTab } = this.state;
    const view = views[activeTab];

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.title}>{view.title}</div>
        <div className={styles.toggle}>
          {views.map((tab, index) => (
            <span
              key={tab.tab}
              data-testid="view"
              className={classnames({
                [styles.active]: view.tab === tab.tab,
                [styles.tab]: true
              })}
              onClick={() => this.handleChangeActiveTab(index)}
            >
              {tab.tab}
            </span>
          ))}
        </div>
        <div className={styles.table}>
          {(view.segmentId || view.url) && <ScopedListView view={view} />}
        </div>

        <div className={styles.seeAll}>
          <Link
            to={{
              pathname: `/scores/${scoreId}/${
                view.account ? 'accounts' : 'users'
              }`,
              search: view.seeAll ? view.seeAll : `?segment=${view.segmentId}`
            }}
          >
            See all
          </Link>
        </div>
      </div>
    );
  }
}
