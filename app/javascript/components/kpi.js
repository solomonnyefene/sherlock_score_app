import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import {
  ResponsiveContainer,
  LineChart,
  XAxis,
  YAxis,
  Line,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import OutsideClickHandler from 'react-outside-click-handler';
import minBy from 'lodash/minBy';
import maxBy from 'lodash/maxBy';
import moment from 'moment';

import { round } from 'util/format';
import { injectStores } from 'lib/stores';
import Metric from 'components/metric';
import IconToggle from 'components/icon_toggle';
import Popup from 'components/popup';
import theme from 'lib/ui_common/score_theme.module.scss';
import styles from './kpi.module.scss';
import LoadingDots from 'components/loading_dots';

const RANGE_BUFFER = 0.1;
const RANGE = [
  (dataMin) => Math.floor(dataMin - dataMin * RANGE_BUFFER),
  (dataMax) => Math.ceil(dataMax + dataMax * RANGE_BUFFER),
];
const DEFAULT_X_AXIS_FORMATTER = (payload) =>
  moment(payload.value).format('ll');

const XAxisTick = ({
  x,
  y,
  stroke,
  payload,
  xAxisFormatter = DEFAULT_X_AXIS_FORMATTER,
}) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text className={styles.label} x={0} y={0} dy={16} textAnchor="middle">
        {xAxisFormatter(payload)}
      </text>
    </g>
  );
};

const YAxisTick = ({ x, y, stroke, payload, formatter }) => {
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        className={styles.label}
        x={0}
        y={0}
        dy={4}
        dx={-20}
        textAnchor="middle"
      >
        {formatter ? formatter(payload.value) : payload.value}
      </text>
    </g>
  );
};
const stores = {
  scoresStore: 'scoresStore',
};

const HUMANIZE_DELTA = {
  1: 'yesterday',
  7: '7 days ago',
  30: '30 days ago',
};

export default
@injectStores(stores)
class Kpi extends React.Component {
  static propTypes = {
    className: PropTypes.string,
    kpis: PropTypes.arrayOf(
      PropTypes.shape({
        title: PropTypes.string,
        metric: PropTypes.string,
        percentage: PropTypes.number,
        current: PropTypes.number,
        previous: PropTypes.number,
        icon: PropTypes.string,
        tooltip: PropTypes.func,
        graph: PropTypes.array,
        description: PropTypes.string,
        color: PropTypes.string,
        formatter: PropTypes.func,
        xAxisFormatter: PropTypes.func,
      })
    ),
  };

  constructor(props) {
    super(props);

    this.state = {
      activeKpi: props.activeKpi || 0,
      hover: false,
      open: false,
    };
  }

  handleChangeActiveKpi(activeKpi) {
    this.setState({ activeKpi });
  }

  render() {
    const {
      className,
      kpis,
      scoresStore,
      modal,
      color,
      condition = () => true,
      labelCondition,
    } = this.props;
    const { activeKpi, hover, open } = this.state;
    const { lookback } = scoresStore.currentScore;

    const kpi = kpis[activeKpi];

    const minData = minBy(kpi.graph, kpi.dataKey);
    const maxData = maxBy(kpi.graph, kpi.dataKey);
    let ticks = kpi.ticks;

    if (modal && minData && maxData && !kpi.ticks) {
      const min = minData[kpi.dataKey];
      const max = maxData[kpi.dataKey];
      const initial = Math.floor(min - min * RANGE_BUFFER);
      const final = Math.ceil(max + max * RANGE_BUFFER);

      const delta = final - initial;
      const round = (num) => Math.trunc(Math.round(num * 10) / 10);
      const tick = delta / 4;

      ticks = [
        initial,
        round(initial + tick),
        round(initial + tick * 2),
        round(initial + tick * 3),
        final,
      ];
    }

    const chartMargins = modal
      ? { top: 5, right: 50, left: 20, bottom: 5 }
      : {};

    if (kpi.loading) {
      return (
        <div
          className={classnames(
            styles.container,
            className,
            hover && styles.containerHover,
            modal && styles.containerExpanded
          )}
        >
          <div className={styles.title}>{kpi.title}</div>
          <div className={styles.metric}>
            <Metric
              {...kpi}
              deltaLabel={kpi.deltaLabel || HUMANIZE_DELTA[lookback]}
            />
          </div>
          <div className={classnames(styles.graph, styles.loading)}>
            <LoadingDots />
          </div>
          <div className={styles.description}>{kpi.description}</div>
        </div>
      );
    }

    return (
      <React.Fragment>
        <Popup open={open}>
          <div className={styles.popupWrapper}>
            <div className={styles.popupContainer}>
              <OutsideClickHandler
                onOutsideClick={() => this.setState({ open: false })}
              >
                <Kpi {...this.props} activeKpi={activeKpi} modal />
              </OutsideClickHandler>
            </div>
          </div>
        </Popup>
        <div
          className={classnames(
            styles.container,
            className,
            hover && styles.containerHover,
            modal && styles.containerExpanded,
            !kpi.graph && !kpi.loading && styles.noGraph
          )}
        >
          <div className={styles.title}>{kpi.title}</div>
          {kpis.length > 1 && (
            <div className={styles.toggle}>
              <IconToggle
                icons={kpis}
                active={activeKpi}
                onClick={(index) => this.handleChangeActiveKpi(index)}
              />
            </div>
          )}
          {condition() ? (
            <React.Fragment>
              <div className={styles.metric}>
                <Metric
                  {...kpi}
                  deltaLabel={kpi.deltaLabel || HUMANIZE_DELTA[lookback]}
                />
              </div>
              {kpi.graph && kpi.graph.length && (
                <div className={styles.graph}>
                  <ResponsiveContainer
                    width="100%"
                    height={parseInt(styles.graphHeight) * (modal ? 2 : 1)}
                  >
                    <LineChart data={kpi.graph} margin={chartMargins}>
                      {modal && (
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          axisLine={false}
                        />
                      )}
                      <XAxis
                        dataKey={kpi.xAxisDataKey || 'Date'}
                        hide={!modal}
                        tick={<XAxisTick xAxisFormatter={kpi.xAxisFormatter} />}
                        axisLine={false}
                        tickLine={false}
                        tickSize={15}
                      />
                      <YAxis
                        dataKey={kpi.dataKey}
                        hide={!modal}
                        domain={kpi.range || RANGE}
                        tick={<YAxisTick formatter={kpi.formatter} />}
                        axisLine={false}
                        tickLine={false}
                        ticks={ticks}
                        interval={0}
                        allowDecimals={false}
                      />
                      <Tooltip
                        content={kpi.tooltip}
                        formatter={kpi.formatter}
                      />
                      <Line
                        dataKey={kpi.dataKey}
                        type="monotone"
                        strokeWidth={3}
                        stroke={
                          color
                            ? color
                            : modal
                            ? theme.carribbeanGreen
                            : theme.linkColor
                        }
                        dot={false}
                        animationDuration={500}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </React.Fragment>
          ) : (
            <div className={styles.graph}>
              <p style={{ textAlign: 'center', color: '#858585' }}>
                {labelCondition}
              </p>
            </div>
          )}
          <div className={styles.description}>{kpi.description}</div>
          {!modal && (
            <div
              className={styles.expand}
              onMouseEnter={() => this.setState({ hover: true })}
              onMouseLeave={() => this.setState({ hover: false })}
              onClick={() => this.setState({ open: true })}
            >
              <FontAwesomeIcon icon="expand" />
            </div>
          )}
        </div>
      </React.Fragment>
    );
  }
}
