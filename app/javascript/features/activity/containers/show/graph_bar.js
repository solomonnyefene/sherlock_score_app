import React from 'react';
import classnames from 'classnames';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import styles from './graph_bar.module.scss';
import moment from 'moment';
import { numeric } from 'util/format';
moment.locale();

export default ({
  className,
  modal,
  titleComponent,
  data,
  labelCondition,
  condition = () => true,
  scope,
  allowDecimals = false
}) => {
  const chartMargins = modal ? { top: 5, right: 50, left: 20, bottom: 5 } : {};
  const scopeLabel = {
    users: 'users',
    group: 'accounts',
    events: 'times'
  };

  const CustomTooltip = props => {
    if (!props.payload || !props.payload.length) {
      return null;
    }

    const [
      {
        payload: { days_ago, count }
      }
    ] = props.payload;

    return (
      <div className={styles.tootip}>
        <h6>{days_ago}</h6>
        <p>
          {numeric(count)} {scopeLabel[scope]}
        </p>
      </div>
    );
  };

  const parseData = _item => {
    const days_ago = moment(new Date())
      .subtract(_item.days_ago, 'days')
      .format('MMM DD');

    return {
      ..._item,
      days_ago
    };
  };

  const YAxisTick = ({ x, y, payload }) => {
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
          {numeric(payload.value)}
        </text>
      </g>
    );
  };
  return (
    <div className={classnames(styles.container, className)}>
      {condition() ? (
        <React.Fragment>
          <div className={styles.title}>{titleComponent || ''}</div>
          {data && (
            <div className={styles.graph}>
              <ResponsiveContainer
                width="100%"
                height={parseInt(styles.graphHeight) * (modal ? 2 : 1)}
              >
                <BarChart
                  height={300}
                  data={data.map(parseData).reverse()}
                  margin={chartMargins}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    axisLine={false}
                  />
                  <XAxis dataKey="days_ago" axisLine={false} tickLine={false} />
                  <YAxis
                    allowDecimals={allowDecimals}
                    dataKey="count"
                    axisLine={false}
                    tickLine={false}
                    tick={<YAxisTick />}
                  />
                  <Tooltip cursor={false} content={CustomTooltip} />
                  <Bar dataKey="count" fill="#053692" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </React.Fragment>
      ) : (
        labelCondition
      )}
      {/* <div className={styles.description}>Description</div> */}
    </div>
  );
};
