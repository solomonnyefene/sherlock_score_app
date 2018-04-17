import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Donut from 'components/donut';
import LoadingTile from './loading_tile';
import { round, numeric } from 'util/format';
import lookup from 'decorators/lookup';
import Trend from 'react-trend';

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

const LOOKBACK_TO_AVERAGE = {
  1: 'Daily Average Score',
  7: 'Weekly Average Score',
  30: 'Monthly Average Score'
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
    const { data: { activeUserCount, averageScore, totalScore, scoreOverTime } } = dashboardSummary;

    const percent = round(averageScore * 100, 1);
    const totalUsers = numeric(round(activeUserCount));
    const lookbackDays = score.getConfig().getLookbackInDays();

    console.log('scoreOverTime', scoreOverTime);
    const overTimeTotal = scoreOverTime.map(score => score.total_score).reverse();
    const overTimeAvg = scoreOverTime.map(score => score.avg_score).reverse();
    const overTimeActives = scoreOverTime.map(score => score.total_score / score.avg_score).reverse();

    return (
      <div className={style.summary}>
        <div className={classNames(style.totalScore, style.cell)}>
          <h3 className={style.resultLabel}>{ LOOKBACK_TO_TOTAL_SCORE[score.getConfig().getLookbackInDays()] }</h3>
          <p className={style.result}>{numeric(round(totalScore * 100, 0))}</p>
          <div className={style.trendContainer}>
            <Trend
              smooth
              autoDraw
              autoDrawDuration={700}
              autoDrawEasing="ease-out"
              data={overTimeTotal}
              gradient={['#91c5ff', '#4990e1']}
              radius={10}
              strokeWidth={3}
              strokeLinecap={'butt'}
            />
          </div>
        </div>

        <div className={classNames(style.averageScore, style.cell)}>
          <div>
            <h3 className={style.resultLabel}>{ LOOKBACK_TO_AVERAGE[score.getConfig().getLookbackInDays()] }</h3>
            <p className={style.result}>{percent}</p>
          </div>
          <div className={style.trendContainer}>
            <Trend
              smooth
              autoDraw
              autoDrawDuration={700}
              autoDrawEasing="ease-out"
              data={overTimeAvg}
              gradient={['#efc889', '#f4aa33']}
              radius={10}
              strokeWidth={3}
              strokeLinecap={'butt'}
            />
          </div>
        </div>

        <div className={classNames(style.activeUsers, style.cell)}>
          <div>
            <h3 className={style.resultLabel}>{ LOOKBACK_TO_AU_TITLE[score.getConfig().getLookbackInDays()] }</h3>
            <p className={style.result}>{totalUsers}</p>
          </div>
          <div className={style.trendContainer}>
            <Trend
              smooth
              autoDraw
              autoDrawDuration={700}
              autoDrawEasing="ease-out"
              data={overTimeActives}
              gradient={['#97ecd2', '#39c99c']}
              radius={10}
              strokeWidth={3}
              strokeLinecap={'butt'}
            />
          </div>
        </div>
      </div>
    );
  }
}

export default Summary;
