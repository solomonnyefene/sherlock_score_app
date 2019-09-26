import classnames from 'classnames';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { round } from 'util/format';

import EmptyState from 'components/empty_state';
import styles from 'features/dashboard/components/top_accounts.module.scss';
import Table from 'components/table/simple';

const EMPTY_HEADLINE = 'Missing something?';
const EMPTY_DESCRIPTION = 'No top accounts found.';

const COLUMNS = [
  {
    name: 'Account',
    type: 'company',
    width: 300,
    render: ({ id, name }) => ({ id, name })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round(score * 100, 1)
  }
];

class TopAccounts extends Component {
  static propTypes = {
    accounts: PropTypes.array.isRequired,
    className: PropTypes.string
  };

  _renderContents() {
    const { accounts } = this.props;

    if (accounts.length === 0) {
      return (
        <EmptyState
          icon="fa-users"
          headline={EMPTY_HEADLINE}
          description={EMPTY_DESCRIPTION}
        />
      );
    }

    return <Table data={accounts} columns={COLUMNS} />;
  }

  render() {
    return (
      <div className={classnames(styles.container, this.props.className)}>
        <h1 className={styles.header}>Top accounts</h1>
        {this._renderContents()}
      </div>
    );
  }
}

export default TopAccounts;
