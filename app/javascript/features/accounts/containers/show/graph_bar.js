import React, { useState } from 'react';
import moment from 'moment';
import find from 'lodash/find';
import {
  BarChart,
  Bar,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';

import styles from './graph_bar.scss';
import { numeric } from 'util/format';
import useFetch from 'util/hooks/use_fecth';
import { accountFrequenciesPath } from 'features/accounts/routes/helpers';

moment.locale();

const LOOKBACK_OPTIONS = [
  { name: "Today", ago: "today", short: "today", key: 0 },
  { name: "Yesterday", ago: "yesterday", short: "yesterday", key: 1 },
  { name: "Last 7 days", ago: "7 days ago", short: "7-days", key: 7 },
  { name: "Last 30 days", ago: "30 days ago", short: "30-days", key: 30 },
  { name: "Last 60 days", ago: "60 days ago", short: "60-days", key: 60 },
  { name: "Last 90 days", ago: "90 days ago", short: "90-days", key: 90 },
];

export default ({
  id,
  lookback,
}) => {
  const [frequency, setFrequency] = useState([]);

  useFetch({
    method: 'get',
    url: accountFrequenciesPath(id),
    callback: ({ over_time }) => {
      setFrequency(over_time);
    }
  });

  const CustomTooltip = props => {
    if (!props.payload || !props.payload.length) {
      return null;
    }

    const [
      {
        payload: {
          count,
          emails,
          days_ago,
        }
      }
    ] = props.payload;

    console.log('A', count,
    emails,
    days_ago);

    return (
      <div className={styles.tootip}>
        <h6>{days_ago}</h6>
        <p>
          teste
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

  const Title = () => {
    const lookbackText = find(LOOKBACK_OPTIONS, { key: lookback }).ago;

    return (
      <React.Fragment>
        <span className={styles.primary}>{`${frequency.length} days active`}</span>
        <span className={styles.secondary}>{` / vs ${lookbackText}`}</span>
      </React.Fragment>
    );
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
    <div className={styles.container}>
      <div className={styles.title}>
        <Title />
      </div>
      <div className={styles.graph}>
        <ResponsiveContainer
          width="100%"
          height={parseInt(styles.graphHeight)}
        >
          <BarChart
            height={300}
            data={frequency.map(parseData).reverse()}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              axisLine={false}
            />
            <XAxis dataKey="days_ago" axisLine={false} tickLine={false} />
            <YAxis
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
    </div>
  );
};
