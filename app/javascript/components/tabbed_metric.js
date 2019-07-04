import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { findWhere } from 'underscore';
import classNames from 'classnames';

import styles from './tabbed_metric.module.scss';
import Select from 'components/km_select';
import MetricsCard from 'components/metrics_card';

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },	
  { name: 'Yesterday', key: 1 },	
  { name: 'Last 7 days', key: 7 },	
  { name: 'Last 30 days', key: 30 },	
  { name: 'Last 90 days', key: 90 },	
  { name: 'Ever', key: -1 }	
];

class TabbedMetric extends Component {
  static propTypes = {
    tabs: PropTypes.arrayOf(PropTypes.shape({
      key: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      render: PropTypes.func.isRequired,
    })).isRequired,
    fullWidth: PropTypes.bool,
    breakLine: PropTypes.bool,
    smallTitle: PropTypes.bool,
    onChangeLookback: PropTypes.func,
  };

  static defaultProps = {
    fullWidth: false,
    breakLine: false,
    smallTitle: false,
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

  _renderTab ({ key, name, onClick, ...tab }) {
    const { activeTab } = this.state;
    const {
      fullWidth,
      breakLine,
      smallTitle,
    } = this.props;

    const metrics = [{
      key,
      name,
      ...tab,
    }];

    const classname = classNames(styles.metricsContainer, {
      [styles.active]: activeTab === key,
      [styles.minWidth]: !fullWidth,
    });

    const tabContainerClassname = classNames(styles.tabContainer, {
      [styles.fullWidth]: fullWidth,
    });

    const handleClick = () => {
      if (onClick) {
        onClick();
      }

      this._tabTo(key);
    };

    return (
      <div
        key={key}
        onClick={handleClick}
        className={tabContainerClassname}
      >
        <MetricsCard
          metrics={metrics}
          breakLine={breakLine}
          containerClassnames={classname}
          titleClassnames={smallTitle ? styles.metricTitle : undefined}
        />
      </div>
    );
  }

  renderTabs = tabs => {
    const { fullWidth } = this.props;

    const classnames = classNames(styles.tabs, {
      [styles.fullWidth]: fullWidth,
    });

    return Boolean(tabs.length) && (
      <div className={classnames}>
        { tabs.map(tab => this._renderTab(tab)) }
      </div>
    );
  };

  render () {
    const {
      tabs,
      lookback,
      onChangeLookback,
    } = this.props;

    const activeTab = this._getActiveTab();

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          { this.renderTabs(tabs) }
          {onChangeLookback && (
            <div className={styles.lookbackSelector}>
              <Select	
                value={lookback}
                options={LOOKBACK_OPTIONS}	
                onChange={onChangeLookback}	
              />
            </div>
          )}
        </div>
        <div>
          {activeTab.render()}
        </div>
      </div>
    );
  }
}

export default TabbedMetric;
