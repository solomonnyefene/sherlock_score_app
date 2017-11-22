import React, { Component } from 'react';
import classNames from 'classnames';
import OverTimeTile from 'views/query_boxes/over_time_tile';
import { runQuery } from 'query/component_interface';

import style from './summary.scss';

const AVERAGE_SCORE = 'averageScore';
const ACTIVE_USERS = 'activeUsers';

const getActiveUserQuery = (subject, period) => ({
  params: {
    date_range: {
      type: 'preset',
      preset: 'last_30_days'
    },
    conditions: {
      type: 'or',
      operands: [
        {
          type: 'event',
          event: 'ran report',
          date_range: {
            type: 'preset',
            preset: 'last_30_days'
          }
        }
      ]
    },
    segment_by: []
  }
});

const getScoreOverTime = score => ({
  params: {
    global_filter: {
      type: 'or',
      operands: [
        {
          type: 'event',
          event: 'ran report',
          date_range: {
            type: 'preset',
            preset: 'last_30_days'
          }
        }
      ]
    },
    time_period: 'day',
    date_range: {
      type: 'preset',
      preset: 'last_30_days'
    },
    score: {
      event_weights: [
        {
          weight: 1,
          filter: {
            type: 'event',
            event: 'ran report'
          }
        }
      ],
      lookback: 604800000
    }
  },
  options: {
    limit: 10000,
    order: null,
    sort: null
  }
});

class Summary extends Component {
  componentDidMount () {
    const { score, period } = this.props; // TODO: pass score & period in

    runQuery(AVERAGE_SCORE, getScoreOverTime(score));
    runQuery(ACTIVE_USERS, getActiveUserQuery(score, period));
  }

  render () {
    return (
      <div className={classNames(style.summary, style.cell)}>
        <OverTimeTile
          name={AVERAGE_SCORE}
          title=" "
          description="Average score"
          autoRun={false}
        />
        <OverTimeTile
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
