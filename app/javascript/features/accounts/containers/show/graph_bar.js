import React, { useState, useEffect } from 'react';
import moment from 'moment';
import map from 'lodash/map';
import find from 'lodash/find';
import filter from 'lodash/filter';
import { get } from 'util/request_helpers';
import {
  BarChart,
  Bar,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';

import styles from './graph_bar.module.scss';
import Avatar from 'components/avatar';
import { track } from 'util/track';
import { numeric } from 'util/format';
import { accountDaysActivePath } from 'features/accounts/routes/helpers';
import UsersTable from 'features/users/components/index/users_table';

moment.locale();

const MAX_DISPLAYED_EMAILS = 6;
const LOOKBACK_OPTIONS = [
  { name: 'Today', ago: 'today', short: 'today', key: 0 },
  { name: 'Yesterday', ago: 'yesterday', short: 'yesterday', key: 1 },
  { name: 'Last 7 days', ago: '7 days ago', short: '7-days', key: 7 },
  { name: 'Last 30 days', ago: '30 days ago', short: '30-days', key: 30 },
  { name: 'Last 60 days', ago: '60 days ago', short: '60-days', key: 60 },
  { name: 'Last 90 days', ago: '90 days ago', short: '90-days', key: 90 }
];

export default ({ id, lookback }) => {
  const [frequency, setFrequency] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => track('Account detail Days Active viewed'), []);

  useEffect(
    () => {
      const doFetch = async () => {
        const over_time = await get(
          `${accountDaysActivePath(id)}?lookback=${lookback}`
        );

        setFrequency(over_time);
        setSelectedIndex(over_time.length - 1);
      };

      doFetch();
    },
    [id, lookback]
  );

  const CustomTooltip = props => {
    if (!props.payload || !props.payload.length) {
      return null;
    }

    const [
      {
        payload: { count, emails, days_ago }
      }
    ] = props.payload;

    const emailsList = emails ? emails.split(',') : [];
    const displayedEmails = emailsList.slice(0, MAX_DISPLAYED_EMAILS);
    const notDisplayed = count - MAX_DISPLAYED_EMAILS;

    return (
      <div className={styles.tootip}>
        <p className={styles.tooltipTitle}>{days_ago}</p>
        <p className={styles.tooltipDescription}>
          {`${count} user${count > 1 ? 's' : ''} active`}
        </p>
        {map(displayedEmails, email => (
          <div key={email} className={styles.user}>
            <Avatar email={email} />
            <span>{email}</span>
          </div>
        ))}
        {notDisplayed > 0 && (
          <p className={styles.tooltipDescription}>
            {`...and ${notDisplayed} more.`}
          </p>
        )}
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

  const handleClick = (data, index) => {
    setSelectedIndex(index);
  };

  const Title = () => {
    const active = filter(frequency, ({ count }) => count > 0);
    const lookbackText = find(LOOKBACK_OPTIONS, { key: lookback }).name;

    return (
      <React.Fragment>
        <span className={styles.primary}>{`${
          active ? active.length : 0
        } days active`}</span>
        <span
          className={styles.secondary}
        >{` / ${lookbackText.toLowerCase()}`}</span>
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

  const data = frequency ? frequency.map(parseData).reverse() : [];
  const { days_ago } = data[selectedIndex] || {};
  const { users = [] } = data[selectedIndex] || {};

  const TitleUsers = () => (
    <>
      {days_ago}
      <span style={{ fontSize: 14, color: '#acacac', marginLeft: 8 }}>
        {' '}
        {users.length} active users
      </span>
    </>
  );

  return (
    <React.Fragment>
      <div className={styles.container}>
        <div className={styles.title}>
          <Title />
        </div>
        <div className={styles.graph}>
          <ResponsiveContainer
            width="100%"
            height={parseInt(styles.graphHeight)}
          >
            <BarChart data={data} height={300}>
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
                allowDecimals={false}
                tick={<YAxisTick />}
              />
              {/* <Tooltip cursor={false} content={CustomTooltip} /> */}
              <Bar dataKey="count" onClick={handleClick}>
                {data.map((entry, index) => (
                  <Cell
                    cursor="pointer"
                    key={`cell-${index}`}
                    fill={index === selectedIndex ? '#538fd8' : '#053692'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div>
        <UsersTable
          users={users.map(_user => ({
            ..._user,
            display_name: _user.email,
            tracking_id: _user.email
          }))}
          title={<TitleUsers />}
          perPage={users.length}
          total={users.length}
          lite
        />
      </div>
    </React.Fragment>
  );
};
