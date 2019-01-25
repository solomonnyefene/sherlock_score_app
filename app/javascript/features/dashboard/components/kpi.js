import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import Metric from 'components/metric';
import IconToggle from 'components/icon_toggle';
import styles from './kpi.scss';

export default class Kpi extends React.Component {
  static propTypes = {
    className: PropTypes.string,
    kpis: PropTypes.arrayOf(PropTypes.shape({
      title: PropTypes.string,
      metric: PropTypes.string,
      percentage: PropTypes.number,
      current: PropTypes.number,
      previous: PropTypes.number,
      icon: PropTypes.string,
      tooltip: PropTypes.string,
      graph: PropTypes.array,
      description: PropTypes.string,
    }))
  };

  state = {
    activeKpi: 0
  };

  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const { className, kpis } = this.props;
    const { activeKpi } = this.state;

    const kpi = kpis[activeKpi];

    return (
      <div className={classnames(styles.container, className)}> 
        <div className={styles.title}>{kpi.title}</div>
        <div className={styles.toggle}>
          <IconToggle
            icons={kpis}
            active={activeKpi}
            onClick={index => this.handleChangeActiveKpi(index)}
          />
        </div>
        <div className={styles.metric}>
          <Metric {...kpi} deltaLabel="30 days ago" />
        </div>
        <div className={styles.description}>
          This is a KPI description
        </div>
      </div>
    )
  }
}
