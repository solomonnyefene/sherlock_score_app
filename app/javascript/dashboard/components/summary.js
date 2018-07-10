import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import { round, numeric } from 'util/format';
import { LOOKBACK_ENUM_TO_DAYS } from 'util/lookback_conversions'
import Trend from 'react-trend';

import style from './summary.scss';

const LOOKBACK_TO_AU_TITLE = {
  "ONE_DAY": 'Daily Active Users',
  "SEVEN_DAYS": 'Weekly Active Users',
  "THIRTY_DAYS": 'Monthly Active Users'
}

const LOOKBACK_TO_TOTAL_SCORE = {
  "ONE_DAY": 'Daily Total Score',
  "SEVEN_DAYS": 'Weekly Total Score',
  "THIRTY_DAYS": 'Monthly Total Score'
}

const LOOKBACK_TO_AVERAGE = {
  "ONE_DAY": 'Daily Average Score',
  "SEVEN_DAYS": 'Weekly Average Score',
  "THIRTY_DAYS": 'Monthly Average Score'
}

class Summary extends Component {
  static propTypes = {
    lookback: PropTypes.string.isRequired,
    activeUsers: PropTypes.number.isRequired,
    avgScore: PropTypes.number.isRequired,
    scoreOverTime: PropTypes.object.isRequired
  }

  render () {
    const { lookback, activeUsers, avgScore, totalScore, scoreOverTime } = this.props;

    const percent = round(avgScore * 100, 1)
    const totalUsers = numeric(round(activeUsers))

    const overTimeTotal = scoreOverTime.slice(0, LOOKBACK_ENUM_TO_DAYS[lookback]-1).map(score => score.totalScore).reverse()
    if (overTimeTotal.length === 1) {
      overTimeTotal.unshift(0)
    }

    return (
      <div className={classNames(style.summary, style.cell)}>
        <div className={style.totalScore}>
          <h3 className={style.resultLabel}>{ LOOKBACK_TO_TOTAL_SCORE[lookback] }</h3>
          <p className={style.result}>{numeric(round(totalScore * 100, 0))}</p>
          <div className={style.trendContainer}>
            { overTimeTotal.length > 1
              && <Trend
                    smooth
                    autoDraw
                    autoDrawDuration={700}
                    autoDrawEasing="ease-out"
                    data={overTimeTotal}
                    gradient={['#91c5ff', '#4990e1']}
                    radius={10}
                    strokeWidth={3}
                    strokeLinecap={'butt'}/> }
          </div>

          <div className={style.divider} />

          <div>
            <h3>{ LOOKBACK_TO_AVERAGE[lookback] }</h3>
            <p className={style.result}>{percent}</p>
          </div>

          <div className={style.divider} />

          <div>
            <h3>{ LOOKBACK_TO_AU_TITLE[lookback] }</h3>
            <p className={style.result}>{numeric(activeUsers)}</p>
          </div>
        </div>
      </div>
    );
  }
}

export default Summary;
