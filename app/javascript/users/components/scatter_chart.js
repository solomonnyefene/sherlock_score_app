import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import React, { Component } from 'react';
import classNames from 'classnames';

import styles from './scatter_chart.scss';

import lookup from 'decorators/lookup';
import Avatar from 'components/avatar';
import Table from 'components/table/simple';
import Faker from 'faker';

import getTenure from 'components/decorators/get_tenure';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

const daysAgo = time => {
  const dayMs = 24*60*60*1000;
  return (Date.now() - time) / dayMs;
}

const Loader = () => (
  <div className={styles.container}>
    <h2>Engagement score by tenure</h2>
    <div className={styles.chart}>
      <div className={styles.axis}>
        {[...Array(6)].map((num, index) => (
          <div key={index} className={styles.yAxis}>
            <div className={styles.label}>
              {index * 20}
            </div>
          </div>
        ))}
        
        <h2 className={styles.yLabel}>Engagement score</h2>
      </div>

      <div className={styles.axis}>
        {[...Array(6)].map((num, index) => (
          <div key={index} className={styles.xAxis}>
            <div className={styles.label}>
            </div>
          </div>
        ))}

        <h2 className={styles.xLabel}>Days since signup</h2>
      </div>
    </div>
  </div>
)

@getTenure({
  loader: <Loader />
})
class ScatterChart extends Component {
  static propTypes = {
    userTenure: PropTypes.array
  };

  render () {
    const { userTenure } = this.props;
    const { created_at } = userTenure[0];
    const maxDaysAgo = daysAgo(created_at);

    return (
      <div className={styles.container}>
        <h2>Engagement score by tenure</h2>

        <div className={styles.chart}>
          <div className={styles.axis}>
            {[...Array(6)].map((num, index) => (
              <div key={index} className={styles.yAxis}>
                <div className={styles.label}>
                  {index * 20}
                </div>
              </div>
            ))}
            
            <h2 className={styles.yLabel}>Engagement score</h2>
          </div>

          <div className={styles.axis}>
            {[...Array(6)].map((num, index) => (
              <div key={index} className={styles.xAxis}>
                <div className={styles.label}>
                  {Math.floor(maxDaysAgo * (index/5))}
                </div>
              </div>
            ))}

            <h2 className={styles.xLabel}>Days since signup</h2>
          </div>

          {userTenure.map((user, index) => (
            <Link
              to={`/user/${user.id}`}
              className={styles.dot}
              key={index}
              style={{
                top: 100 - (user.score * 100) + '%',
                left: (daysAgo(user.created_at) / maxDaysAgo) * 100 + '%'
              }}
            >
              <div className={classNames(styles.tooltip, {
                [styles.positionLeft]: ((daysAgo(user.created_at) / maxDaysAgo) * 100) > 90
              })}>
                <div className={styles.email}>
                  <span>
                    {user.email}
                  </span>
                </div>
                <div className={styles.score}><strong>{Math.floor(user.score * 100)}</strong> Engagement score</div>
                <div className={styles.signUp}><strong>{Math.floor(daysAgo(user.created_at))}</strong> Days since signup</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  }
}

export default ScatterChart;
