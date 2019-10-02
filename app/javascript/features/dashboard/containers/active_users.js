import React from 'react';
import numeral from 'numeral';

import Kpi from 'components/kpi';
import { injectStores } from 'lib/stores';
import { numeric } from 'util/format';

const stores = {
  scoresStore: 'scoresStore'
};

const HUMANIZE_TITLE = {
  1: 'Daily',
  7: 'Weekly',
  30: 'Monthly'
};

const HUMANIZE_TEXT = {
  1: 'day',
  7: '7 days',
  30: '30 days'
};

const formatUserCount = count =>
  count > 10000 ? numeral(count).format('0.0a') : numeric(count);

@injectStores(stores)
export default class ActiveUsers extends React.Component {
  render() {
    const { scoresStore, className, data = {}, graph } = this.props;
    const { lookback } = scoresStore.currentScore;

    const usersDescription = `${numeric(
      data.active_users
    )} users have done at least one scored event in the last ${
      HUMANIZE_TEXT[lookback]
    }.`;
    const accountsDescription = `${numeric(
      data.active_accounts
    )} accounts have done at least one scored event in the last ${
      HUMANIZE_TEXT[lookback]
    }.`;

    const kpis = [
      {
        title: `${HUMANIZE_TITLE[lookback]} active users`,
        icon: 'user',
        tooltip: 'Active users',
        metric: data.active_users ? formatUserCount(data.active_users) : '-',
        description: data.active_users ? usersDescription : '',
        current: data.active_users,
        previous: data.active_users_previous,
        graph,
        dataKey: 'Active users',
        formatter: value => Math.round(value).toLocaleString('en')
      },
      {
        title: `${HUMANIZE_TITLE[lookback]} active accounts`,
        icon: 'building',
        metric: data.active_accounts
          ? formatUserCount(data.active_accounts)
          : '-',
        description: data.active_accounts ? accountsDescription : '',
        current: data.active_accounts,
        previous: data.active_accounts_previous,
        graph,
        dataKey: 'Active accounts',
        formatter: value => Math.round(value).toLocaleString('en')
      }
    ];

    return <Kpi className={className} kpis={kpis} />;
  }
}
