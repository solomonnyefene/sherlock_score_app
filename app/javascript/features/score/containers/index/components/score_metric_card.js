import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';

import compose from 'lib/compose';
import daysAgo from 'lib/daysAgo';

import Badge from 'components/badge';
import Donut from 'components/donut';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './score_metric_card.module.scss';
import { percentage, round } from 'util/format';
import { USERS } from '../constants';

const stores = {
  scoresStore: 'scoresStore'
};

export default compose(
  memo,
  withRouter,
  injectStores(stores),
  observer
)(({ score = {}, empty, scope, scoresStore, history }) => {
  const handleGotoDashboard = _scoreId => () => {
    scoresStore.currentScoreId = _scoreId;
    history.push(`/scores/${_scoreId}/dashboard`);
  };

  const metrics = [
    {
      name: `Monthly active ${scope === USERS ? 'users' : 'accounts'}`,
      children: score.actives
    },
    {
      name: 'Avg Score',
      children: !empty && (
        <div style={{ display: 'flex' }}>
          <span style={{ marginRight: 8 }}>
            {percentage(score.average_score)}
          </span>
          <Donut
            percent={score.average_score * 100}
            radius={12}
            strokeWidth={6}
            showNum={false}
          />
        </div>
      )
    },
    {
      name: 'Avg Activation',
      children: !empty && percentage(round(score.average_activation_rate))
    },
    {
      name: 'Avg Adoption 30 days',
      children: !empty && percentage(round(score.average_adoption_rate))
    },
    {
      name: 'Avg Frequency',
      children: !empty && (
        <div>
          <span>{round(score.frequency, 0)}</span>
          <span className={styles.label}>{`/ ${score.lookback} days`}</span>
        </div>
      )
    }
  ];

  return (
    <div
      className={classNames(styles.card, {
        [styles.empty]: empty
      })}
    >
      <div className={styles.item}>
        <span className={styles.title} onClick={handleGotoDashboard(score.id)}>
          {score.name}
          {score.default && (
            <Badge
              className={styles.badge}
              tooltipContent="This profile is shown by default when you first log in."
            >
              Default
            </Badge>
          )}
        </span>
        <div className={styles.subtitle}>
          <span>Updated {daysAgo(score.updated_at)}</span>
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
