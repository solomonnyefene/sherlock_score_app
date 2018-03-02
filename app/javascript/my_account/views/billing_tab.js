import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import Field from './field';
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
  static contextTypes = {
    subscription: PropTypes.shape({
      name: PropTypes.string.isRequired
    }).isRequired
  };

  _updateCard () {

  }

  _renderCategory (header, value) {
    return (
      <div className={styles.category}>
        <h2 className={styles.header}>{header}</h2>
        <Field value={value} />
      </div>
    );
  }

  render () {
    const { subscription: { status, name } } = this.context;
    const planName = status === 'trialing' ? `Trial ${name}` : name;
    const data = [
      ['Feb 10, 2017', '6674', '$199', 'Paid', <a href="#">View</a>]
    ];

    return(
      <div className={styles.container}>
        <div className={styles.category}>
          <h2 className={styles.header}>Current plan</h2>
          <p>{planName}</p>
        </div>
        <div className={styles.category}>
          <h2 className={styles.header}>Credit card</h2>
          <p>6674</p>
          <a onClick={() => this._updateCard()}>change</a>
        </div>
        <h2 className={styles.header}>Invoices</h2>
        <Table columns={COLUMNS} data={data}/>
      </div>
    )
  }
}

export default BillingTab;
