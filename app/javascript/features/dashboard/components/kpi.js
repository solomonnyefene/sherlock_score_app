import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { ResponsiveContainer, LineChart, XAxis, YAxis, Tooltip, Line } from 'recharts';

import { round } from 'util/format';
import { injectStores } from 'lib/stores';
import Metric from 'components/metric';
import IconToggle from 'components/icon_toggle';
import theme from 'lib/ui_common/score_theme.scss';
import styles from './kpi.scss';

const RANGE_BUFFER = 0.1;
const RANGE = [
  dataMin => round(dataMin - (dataMin * RANGE_BUFFER), 0),
  dataMax => round(dataMax + (dataMax * RANGE_BUFFER), 0)
];

const stores = {
  scoresStore: 'scoresStore',
};

const HUMANIZE_DELTA = {
  1: 'yesterday',
  7: '7 days ago',
  30: '30 days ago',
};

@injectStores(stores)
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
      formatter: PropTypes.func,
    }))
  };

  state = {
    activeKpi: 0
  };

  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const { className, kpis, scoresStore } = this.props;
    const { activeKpi } = this.state;
    const { lookback } = scoresStore.currentScore;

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
          <Metric {...kpi} deltaLabel={HUMANIZE_DELTA[lookback]} />
        </div>
        { kpi.graph && <div className={styles.graph}>
          <ResponsiveContainer
            width="100%"
            height={parseInt(styles.graphHeight)}
            >
            <LineChart data={kpi.graph}>
              <XAxis dataKey="Date" hide />
              <YAxis dataKey={kpi.dataKey} hide domain={RANGE} />
              <Tooltip formatter={kpi.formatter} />
              <Line
                dataKey={kpi.dataKey}
                type="monotone"
                strokeWidth={3}
                stroke={theme.linkColor}
                dot={false}
                animationDuration={500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div> }
        <div className={styles.description}>
          {kpi.description}
        </div>
      </div>
    )
  }
}
