import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Donut from 'components/donut';
import LoadingTile from './loading_tile';
import { round, numeric } from 'util/format';
import lookup from 'decorators/lookup';

import style from './summary.scss';

const LOOKBACK_TO_AU_TITLE = {
  1: 'Daily Active Users',
  7: 'Weekly Active Users',
  30: 'Monthly Active Users'
}

@lookup({
  id: 'dashboardSummary',
  loader: <LoadingTile />,
  path: ({ score }) => `/scores/${score.id}/dashboard/summary`
})
class Summary extends Component {
  static propTypes = {
    activeUserCount: PropTypes.number.isRequired,
    averageScore: PropTypes.number.isRequired
  };

  render () {
    const { score, dashboardSummary } = this.props;
    const { data: { activeUserCount, averageScore } } = dashboardSummary;

    const percent = round(averageScore * 100, 1);
    const totalUsers = numeric(round(activeUserCount));

    return (
      <div className={classNames(style.summary, style.cell)}>
        <Header styles={style.header} label="Summary" />
        <div>
          <h3>Avg Engagement Score</h3>
          <Donut
            percent={percent}
            radius={100}
            strokeWidth={20}
            className={style.donut}
          />
        </div>
        <div className={style.divider}></div>
        <div>
          <h3>{ LOOKBACK_TO_AU_TITLE[score.getConfig().getLookbackInDays()] }</h3>
          <p className={style.result}>{totalUsers}</p>
        </div>
      </div>
    );
  }
}

export default Summary;
