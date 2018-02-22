import React, { Component } from 'react';
import Table from 'components/table/simple';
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
    render: () => ({ disabled: false, actions: ACTIONS, rowData: {} })
  },
];

class TeamTab extends Component {
  render () {
    const data = [
      [{ id: 1, email: 'awyatt@kissmetrics.com' }, 'admin', 'Jan 1, 2017']
    ];

    return(
      <div className={styles.container}>
        <h2 className={styles.header}>Members</h2>
        <Table columns={COLUMNS} data={data}/>
      </div>
    )
  }
}

export default TeamTab;
