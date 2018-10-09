import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import styles from './index.scss';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import Heading from 'components/layout/heading';
import { round, numeric } from 'util/format';
import AccountSettings from 'features/account_settings/containers/account_settings';
import Notice from 'components/core/notice';
import Upgrade from './upgrade';
import gql from 'graphql-tag';
import { graphql } from 'react-apollo';
import { injectStores } from 'lib/stores';

const QUERY = gql`
  query Accounts($scoreId: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
    accounts(score_id: $scoreId, first: $first, after: $after, by: $by, order: $order) {
      total
      first
      after
      by
      order
      results {
        id
        trackingId: tracking_id
        name
        score
        totalUsers: total_users
        activeUsers: active_users
        activeUserPercentage: active_user_percentage
      }
    }
  }
`;

const stores = {
  scoresStore: 'scoresStore'
};

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    render: ({ id, name, trackingId }) => ({ id, name, trackingId })
  },
  {
    id: 'score',
    name: 'Avg Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'active_users',
    name: "Active Users",
    type: 'number',
    render: ({ activeUsers }) => numeric(activeUsers)
  },
  {
    id: 'total_users',
    name: "Total Users",
    type: 'number',
    render: ({ totalUsers }) => numeric(totalUsers)
  },
  {
    id: 'active_user_percentage',
    name: "% Of Users Active",
    type: 'percent',
    render: ({ activeUserPercentage }) => round(activeUserPercentage * 100, 1)
  },
  {
    id: 'created_at',
    name: "Days Since Sign Up",
    type: 'dash'
  },
];

const options = ({ scoresStore }) => ({
  variables: {
    scoreId: scoresStore.currentScoreId,
    limit: 50,
    offset: 0,
    by: 'score',
    order: 'DESC'
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
class Accounts extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  state = {
    showSettings: false
  };

  componentDidMount () {
    analytics.track('Account overview viewed');
  }

  onPageChange = page => {
    const { accounts } = this.props.data
    this.props.data.fetchMore({
      variables: {
        after: (page * accounts.first) - accounts.first,
        first: accounts.first,
        by: accounts.by,
        order: accounts.order
      },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return fetchMoreResult
      }
    })
  }

  renderTable = () => {
    const { networkStatus, accounts } = this.props.data

    if (networkStatus === 1) {
      return (
        <div className={styles.segments}>
          <h1 className={styles.count}>Accounts</h1>
          <Table
            loading={true}
            loaderColumns={COLUMNS}
          />
        </div>
      )
    }

    return (
      <div className={styles.segments}>
        <h1 className={styles.count}>{accounts.total} Accounts</h1>
        <Table
          onSort={this.onSort}
          initialSortBy="score"
          initialSortDirection="DESC"
          data={accounts.results}
          columns={COLUMNS}
          fixedColumn={true}
        />
        <div className={styles.footer}>
          <Paginator
            onPageChange={this.onPageChange}
            total={accounts.total}
            perPage={accounts.first}
            totalPages={Math.ceil(accounts.total / accounts.first)}
            currentPage={(accounts.after + accounts.first) / accounts.first}
          />
        </div>
      </div>
    )
  }

  onSettingsClick = () => this.setState(prevState => ({ showSettings: !prevState.showSettings }))
  onSave = () => {
    this.setState({ showSettings: false })
  }
  onSort = ({ sortBy, sortDirection }) => {
    this.props.data.fetchMore({
      variables: { by: sortBy, order: sortDirection },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return fetchMoreResult
      }
    })
  }

  render() {
    const { stripe_plan_id } = this.context.subscription
    const { networkStatus, error } = this.props.data

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    if (networkStatus === 8) {
      console.error('[Groups] ', error)
    }

    const { showSettings } = this.state
    const { product } = this.props
    const needsMapping = !product.get('account_id_mapping') || !product.get('account_display_name_mapping');

    return (
      <div>
        <Heading>
          Accounts
          <div className={styles.settingsContainer}>
            <a
              className={styles.settingsBtn}
              onClick={this.onSettingsClick}>
              Settings
            </a>
          </div>
        </Heading>
        <div className={ styles.content }>
          <Notice ref={notice => this._notice = notice} />
          { (showSettings || needsMapping) ? <AccountSettings notice={this._notice} onSave={this.onSave} {...this.props} /> : this.renderTable() }
        </div>
      </div>
    )
  }
}

export default Accounts
