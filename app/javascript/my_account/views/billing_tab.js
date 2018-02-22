import React, { Component } from 'react';
import Table from 'components/table/simple';
import styles from './tabs.scss';

const COLUMNS = [
  {
    id: 'date',
    name: 'Date'
  },
  {
    id: 'card',
    name: 'Card'
  },
  {
    id: 'amount',
    name: 'Amount'
  },
  {
    id: 'status',
    name: 'Status'
  },
  {
    id: 'invoice',
    name: 'Invoice'
  }
];

class BillingTab extends Component {
  _renderCategory (header, value) {
    return (
      <div className={styles.category}>
        <h2 className={styles.header}>{header}</h2>
        <p>{value}</p>
      </div>
    );
  }

  render () {
    const data = [
      ['Feb 10, 2017', '6674', '$199', 'Paid', <a href="#">View</a>]
    ];

    return(
      <div className={styles.container}>
        {this._renderCategory('Current plan', 'Apprentice')}
        {this._renderCategory('Credit card', '6674')}
        <h2 className={styles.header}>Invoices</h2>
        <Table columns={COLUMNS} data={data}/>
      </div>
    )
  }
}

export default BillingTab;
