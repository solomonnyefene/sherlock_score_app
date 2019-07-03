import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Tabs from 'components/tabs';
import LoadingBarChart from 'features/dashboard/components/loading/bar_chart';

import styles from 'features/dashboard/components/loading/chart_with_tabs.module.scss';

const LABELS = [
  'Most engaged',
  'Slightly engaged',
  'Passive',
  'Least engaged',
];

const TABS = [
  {
    key: 'distribution',
    name: 'Score distribution',
    render: () => (
      <LoadingBarChart labels={LABELS} />
    )
  }
];

class LoadingChartWithTabs extends Component {
  render () {
    return (
      <div className={styles.container}>
        <Tabs tabs={TABS} />
      </div>
    );
  }
}

export default LoadingChartWithTabs;
