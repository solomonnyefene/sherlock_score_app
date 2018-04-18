import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { omit, keys } from 'underscore';
import getScore from 'components/decorators/get_score'
import Heading from 'components/layout/heading';
import Tabs from './components/tabs';
import Overview from './components/overview';
import Insights from './components/insights';
import { get } from 'util/request_helpers';

import styles from './index.scss';

@getScore()
export default class Users extends Component {

  static propTypes = {
    score: PropTypes.object.isRequired
  };

  componentDidMount() {
    analytics.track('User overview viewed');
  }

  render() {
    const { score } = this.props
    const tabs = [
      {
        key: 'overview',
        name: 'Overview',
        render: () => (
          <div className={styles.activeUsers}>
            <Overview score={score} />
          </div>
        )
      },
      {
        key: 'insights',
        name: 'Insights',
        render: () => (
          <div className={styles.activeUsers}>
            <Insights score={score} />
          </div>
        )
      }
    ];

    return (
      <div>
        <Heading>
          Users
          <div className={styles.dateRange}>last {score.getConfig().getLookbackInDays()} days</div>
        </Heading>
        <div className={styles.content}>
          <div className={styles.activeUsers}>
            <Overview score={score} />
          </div>
        </div>
      </div>
    );
  }
}
