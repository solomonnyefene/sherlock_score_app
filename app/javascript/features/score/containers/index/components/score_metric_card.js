import React, { memo } from 'react';
import { Link } from 'react-router-dom';

import compose from 'lib/compose';
import daysAgo from 'lib/daysAgo';

import Donut from 'components/donut';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './score_metric_card.module.scss';

export default compose(memo)(({ score }) => {
  const metrics = [
    {
      name: 'Monthly active accounts',
      children: '318'
    },
    {
      name: 'Avg Score',
      children: (
        <div style={{ display: 'flex' }}>
          <span style={{ marginRight: 8 }}>54.4</span>
          <Donut
            percent={0.544 * 100}
            radius={12}
            strokeWidth={6}
            showNum={false}
          />
        </div>
      )
    },
    {
      name: 'Avg Activation',
      children: '75.5%'
    },
    {
      name: 'Avg Adoption 30 days',
      children: '65.2%'
    },
    {
      name: 'Avg Frequency',
      children: (
        <div>
          <span>9.5</span>
          <span style={{ fontSize: 16, fontWeight: 400, marginLeft: 10 }}>
            / 30 days
          </span>
        </div>
      )
    }
  ];

  return (
    <div className={styles.card}>
      <div className={styles.item}>
        <Link className={styles.title} to={`/scores/${score.id}/dashboard`}>
          {score.name}
        </Link>
        <div className={styles.subtitle}>
          <span>Created by: {'Derek Skaletsky'}</span>
          <span>Updated {daysAgo(score.status_changed_at)}</span>
        </div>
      </div>
      <div className={styles.metrics}>
        {metrics.map(metric => (
          <div className={styles.metric} key={metric.name}>
            <div className={styles.title}>{metric.name}</div>
            <div className={styles.value} children={metric.children} />
          </div>
        ))}
      </div>
      <div className={styles.item}>
        <Link className={styles.action} to={`scores/${score.id}/edit`}>
          <FontAwesomeIcon icon="cog" />
        </Link>
      </div>
    </div>
  );
});
