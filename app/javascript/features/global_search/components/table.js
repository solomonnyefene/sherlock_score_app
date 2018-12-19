import React from 'react';

import AccountsTable from 'features/global_search/components/accounts_table';
import EventsTable from 'features/global_search/components/events_table';
import UsersTable from 'features/global_search/components/users_table';

const company = {company: {name: 'TimeHero', id: 3}, active_users: 12, score: 40}
const event = {id: 5, name: 'Login', active_users: 45, events: 403}
const user = {user: {name: 'Henrique Sá', id: 3, email: 'henrique@nata.house'}, score: 76, score_change: 0.255}

export default class TableComponent extends React.Component {
  render() {
    return (
      <div>
        <AccountsTable results={[company]} />
        <UsersTable results={[]} />
        <EventsTable results={[event, event]} />
      </div>
    );
  }
}
