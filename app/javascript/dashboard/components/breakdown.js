import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import LoadingTable from './loading_table';
import topUserStyles from './top_users.scss';
import styles from './breakdown.scss';
import { round, percentage, numeric, titleize } from 'util/format';
import lookup from 'decorators/lookup';
import { injectStores } from 'lib/stores';

const INITIAL_SORT_BY = 'percentage_of_total_score';
const INITIAL_SORT_DIRECTION = 'DESC';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
class Breakdown extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  render () {
    const { events, scoresStore } = this.props;
    const columns = [
      {
        id: 'name',
        name: 'Event Name',
        render: ({ id, name }) => (
          <Link
            to={`/scores/${scoresStore.currentScoreId}/activity/${id}`}
          >
            {titleize(name)}
          </Link>
        )
      },
      {
        id: 'counts',
        name: 'Total Events',
        render: ({ totalEvents }) => numeric(totalEvents)
      },
      {
        id: 'weight',
        name: 'Weight',
        render: ({ weight }) => weight
      },
      {
        id: 'event_score',
        name: 'Total Weight',
        render: ({ totalWeight }) => round(totalWeight, 1)
      },
      {
        id: 'percentage_of_total_score',
        name: '% of Total Score',
        render: ({ percentOfTotalScore }) => `${round(percentOfTotalScore, 1) }%`
      }
    ];

    return (
      <div className={classNames(topUserStyles.cell, styles.container)}>
        <Header className={styles.header} label="Engagement score breakdown" />
        <Table loading={false} loaderRowCount={5} data={events} columns={columns} />
      </div>
    );
  }
}

export default Breakdown;
