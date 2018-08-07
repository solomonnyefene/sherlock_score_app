import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Tabs from 'components/tabs';
import Distribution from 'features/dashboard/containers/chart_with_tabs/distribution';
import Overtime from 'features/dashboard/components/chart_with_tabs/overtime';

import styles from 'features/dashboard/components/chart_with_tabs.scss';

class ChartWithTabs extends Component {
  static propTypes = {
    quantiles: PropTypes.array.isRequired,
    activeUsersCount: PropTypes.number,
    scoreOverTime: PropTypes.array.isRequired,
    lastExportedAt: PropTypes.string,
    activeUsersOverTime: PropTypes.array.isRequired,
  };

  static defaultProps = {
    activeUsersCount: 1,
  };

  render () {
    const {
      quantiles, activeUsersCount, scoreOverTime, lastExportedAt,
      activeUsersOverTime,
    } = this.props;
    const tabs = [
      {
        key: 'distribution',
        name: 'Score distribution',
        render: () => (
          <Distribution
            quantiles={quantiles}
            total={activeUsersCount}
          />
        )
      },
      {
        key: 'overtime',
        name: 'Over time',
        render: () => (
          <Overtime
            scoreOverTime={scoreOverTime}
            lastExportedAt={lastExportedAt}
            activeUsersOverTime={activeUsersOverTime}
          />
        )
      },
    ];

    return (
      <div className={styles.container}>
        <Tabs tabs={tabs} />
      </div>
    );
  }
}

export default ChartWithTabs;
