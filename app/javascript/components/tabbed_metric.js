import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { findWhere } from 'underscore';
import classNames from 'classnames';

import styles from './tabbed_metric.scss';
import MetricsCard from 'components/metrics_card';

class Tabs extends Component {
  static propTypes = {
    tabs: PropTypes.array.isRequired
  };

  constructor ({ tabs, activeIndex }) {
    super();

    const activeTab = (activeIndex ? tabs[activeIndex] : tabs[0]) || {};

    this.state = {
      activeTab: activeTab.key
    };
  }

  _tabTo (activeTab) {
    this.setState({ activeTab });
  }

  _getActiveTab () {
    const { activeTab } = this.state;
    const { tabs } = this.props;

    return findWhere(tabs, { key: activeTab });
  }

  _renderTab ({ key, name, ...tab }) {
    const { activeTab } = this.state;

    const metrics = [{
      key,
      name,
      ...tab,
    }];

    const classname = classNames(styles.metricsContainer, {
      [styles.active]: activeTab === key,
    });

    return (
      <div
        key={key}
        onClick={() => this._tabTo(key)}
      >
        <MetricsCard
          metrics={metrics}
          containerClassnames={classname}
        />
      </div>
    );
  }

  renderTabs = tabs => {
    return Boolean(tabs.length) && (
      <div className={styles.tabs}>
        { tabs.map(tab => this._renderTab(tab)) }
      </div>
    );
  };

  render () {
    const { tabs } = this.props;
    const activeTab = this._getActiveTab();

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          { this.renderTabs(tabs) }
          <div>Lookback</div>
        </div>
        <div>
          {activeTab.render()}
        </div>
      </div>
    );
  }
}

export default Tabs;
