import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Trend from 'react-trend';

import style from './summary.scss';

class LoadingTile extends Component {
  render () {
    return (
      <div className={classNames(style.summary, style.cell)}>
        <div className={style.totalScore}>
          <h3 className={style.resultLabel}>Loading Total Score</h3>
          <p className={style.result}>-</p>
          <div className={style.trendContainer}>
            <Trend
              smooth
              autoDraw
              autoDrawDuration={700}
              autoDrawEasing="ease-out"
              data={[0,0]}
              gradient={['#fff', '#fff']}
              radius={10}
              strokeWidth={3}
              strokeLinecap={'butt'}
            />
          </div>

          <div className={style.divider} />

          <div>
            <h3>Loading Average Score</h3>
            <p className={style.result}>-</p>
          </div>

          <div className={style.divider} />

          <div>
            <h3>Loading Active Users</h3>
            <p className={style.result}>-</p>
          </div>
        </div>
      </div>
    );
  }
}

export default LoadingTile;
