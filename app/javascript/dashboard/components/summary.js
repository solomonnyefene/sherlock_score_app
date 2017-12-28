import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import OverTimeTile from 'views/query_boxes/over_time_tile';
import ActiveUsersTile from 'views/query_boxes/active_users_tile';
import SummaryTile from 'views/query_boxes/summary_tile';
import { runQuery } from 'query/component_interface';
import Header from './header';
import Donut from 'components/donut';
import Dash from 'components/dash';
import Period from 'models/period';

import style from './summary.scss';

const AVERAGE_SCORE = 'averageScore';
const ACTIVE_USERS = 'activeUsers';

const getActiveUserQuery = config => {
  const period = config.getLookbackAsPeriodJSON();
  const filters = config.getFilters();
  const operands = filters.map(filter => {
    const json = filter.toJSON();

    json.date_range = period;

    return json
  });

  return {
    params: {
      date_range: Period.lastXDays(30).toJSON(),
      conditions: {
        type: 'or',
        operands
      },
      segment_by: []
    }
  };
};

const getScoreOverTime = score => {
  return {
    params: {
      time_period: 'day',
      date_range: Period.lastXDays(30).toJSON(),
      score
    },
    options: {
      limit: 10000,
      order: null,
      sort: null
    }
  };
};

class Summary extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  componentDidMount () {
    const { score } = this.props;
    const config = score.getConfig();

    runQuery(AVERAGE_SCORE, getScoreOverTime(config.toParams()));
    runQuery(ACTIVE_USERS, getActiveUserQuery(config));
  }

  render () {
    return (
      <div className={classNames(style.summary, style.cell)}>
        <Header styles={style.header} label="Summary" />

        <SummaryTile
          name={AVERAGE_SCORE}
          title=" "
          description="Average score"
          autoRun={false}
        />

        <div className={style.divider}></div>

        <ActiveUsersTile
          name={ACTIVE_USERS}
          title=" "
          description="Active users"
          autoRun={false}
        />
      </div>
    );
  }
}

export default Summary;
