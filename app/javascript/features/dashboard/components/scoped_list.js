import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { Link } from 'react-router-dom';

import Table from 'components/new_table';
import { injectStores } from 'lib/stores';
import styles from './scoped_list.scss';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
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

  handleChangeActiveTab = (activeTab) => {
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
          <Table
            data={view.data}
            columns={view.columns}
            pageSize={5}
            showPagination={false}
            sortable={false}
            loading={!view.data}
            noDataText={null}
          />
        </div>
        <div className={styles.seeAll}>
          <Link to={`/scores/${scoreId}/${view.seeAll}`}>
            See all
          </Link>
        </div>
      </div>
    )
  }
}
