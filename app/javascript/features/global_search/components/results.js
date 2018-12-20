import React from 'react';
import some from 'lodash/some';

import AccountsTable from 'features/global_search/components/accounts_table';
import EventsTable from 'features/global_search/components/events_table';
import UsersTable from 'features/global_search/components/users_table';

export default class ResultsComponent extends React.Component {
  render() {
    const { results } = this.props;

    if (!results || !some(results, 'length')) {
      return null;
    }

    return (
      <div>
        <AccountsTable results={results.accounts} />
        <UsersTable results={results.users} />
        <EventsTable results={results.events} />
      </div>
    );
  }
}
