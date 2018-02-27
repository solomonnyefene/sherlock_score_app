import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import lookup from 'decorators/lookup';
import styles from './tabs.scss';

const ACTIONS = [
  { value: 'revoke_team', text: 'Remove from team', onChange: () => {} },
  { value: 'revoke_admin', text: 'Remove as admin', onChange: () => {} }
];

const COLUMNS = [
  {
    id: 'identity',
    name: 'Name',
    type: 'identity'
  },
  {
    id: 'status',
    name: 'Status'
  },
  {
    id: 'last_login',
    name: 'Last Login'
  },
  {
    id: 'actions',
    name: 'Actions',
    type: 'actions',
    render: () => ({ disabled: true, actions: ACTIONS, rowData: {} })
  },
];

@lookup({
  loader: 'Loading...',
  path: ({ account }) => `/accounts/${account.id}/accounts_users`
})
class TeamTab extends Component {
  static propTypes = {
    account: PropTypes.object.isRequired,
    accountsUsers: PropTypes.array.isRequired
  };

  render () {
    const { accountsUsers = [] } = this.props;
    const data = accountsUsers.map(({ id, email, created_at }) => [
      { id, email }, 'admin', created_at
    ]);

    return(
      <div className={styles.container}>
        <h2 className={styles.header}>Members</h2>
        <Table columns={COLUMNS} data={data}/>
      </div>
    )
  }
}

export default TeamTab;
