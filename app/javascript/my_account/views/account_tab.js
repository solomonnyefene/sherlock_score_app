import React, { Component } from 'react';
import styles from './tabs.scss';

const COMPANY_FIELDS = [
  { key: 'team', field: 'Team name', value: 'Alliioop' },
  { key: 'owner', field: 'Account owner', value: 'lhu@kissmetrics.com' },
  { key: 'created_at', field: 'Sign up date', value: 'Jan 1, 2017' }
];
const USAGE_FIELDS = [
  { key: 'plan', field: 'Current plan', value: 'Trial Sherlock (30 days remaining)' },
  { key: 'mau', field: 'Monthly active users', value: '123 of 10,000' },
  { key: 'profiles', field: 'Scoring profiles', value: '1 of 3' },
  { key: 'seats', field: 'Seats', value: '1 of 20' },
  { key: 'segments', field: 'Custom segments', value: '1 of 10' }
];

class AccountTab extends Component {
  _renderCategory (category, fields) {
    return (
      <div className={styles.category}>
        <h2 className={styles.header}>{category}</h2>
        <ul>{fields.map(this._renderField)}</ul>
      </div>
    );
  }

  _renderField ({ key, field, value }) {
    return (
      <li key={key}>
        <span className={styles.field}>{field}</span>
        <span className={styles.value}>{value}</span>
      </li>
    );
  }

  render () {
    return(
      <div className={styles.container}>
        {this._renderCategory('Company', COMPANY_FIELDS)}
        {this._renderCategory('Usage', USAGE_FIELDS)}
      </div>
    )
  }
}

export default AccountTab;
