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

const LOOKBACK_TO_TOTAL_SCORE = {
  1: 'Daily Total Score',
  7: 'Weekly Total Score',
  30: 'Monthly Total Score'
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
    const { data: { activeUserCount, averageScore, totalScore } } = dashboardSummary;

    const percent = round(averageScore * 100, 1);
    const totalUsers = numeric(round(activeUserCount));

    return (
      <div className={classNames(style.summary, style.cell)}>
        <Header styles={style.header} label="Summary" />
        <div>
          <h3 className={style.totalScoreH3}>{ LOOKBACK_TO_TOTAL_SCORE[score.getConfig().getLookbackInDays()] }</h3>
          <p className={style.result}>{numeric(round(totalScore * 100, 0))}</p>
          <Donut
            percent={percent}
            radius={55}
            strokeWidth={12}
            className={style.donut}
            bottomLabel="AVG SCORE"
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
