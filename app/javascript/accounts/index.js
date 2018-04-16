import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import styles from './index.scss';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import Heading from 'components/layout/heading';
import { round } from 'util/format';
import AccountSettings from './components/settings'
import Notice from 'components/core/notice'
import Upgrade from './upgrade'

const COLUMNS = [
  {
    id: 'name',
    name: 'Company',
    type: 'company',
    width: 280,
    render: ({ id, name, tracking_id }) => ({ id, name, trackingId: tracking_id })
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
    render: ({ active_users }) => active_users
  },
  {
    id: 'total_users',
    name: "Total Users",
    type: 'number',
    render: ({ total_users }) => total_users
  },
  {
    id: 'active_user_percentage',
    name: "% Of Users Active",
    type: 'percent',
    render: ({ active_user_percentage }) => round(active_user_percentage * 100, 1)
  },
  {
    id: 'created_at',
    name: "Days Since Sign Up",
    type: 'dash'
  }
];

@getScore()
@lookup({
  id: 'groupsQuery',
  path: ({ score }) => `/scores/${score.id}/groups`,
  sortBy: 'score',
  sortDirection: 'DESC',
  skip: (p, s, context) => {
    const { stripe_plan_id } = context.subscription
    return (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual')
  }
})
class Accounts extends Component {

  state = {
    showSettings: false
  }

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  componentDidMount() {
    analytics.track('Account overview viewed');
  }

  renderTable = () => {
    const { groupsQuery = {} } = this.props
    const { loading, data = {}, onSort, ...paginator } = groupsQuery
    const { groups = [], total } = data

    return (
      <div className={ styles.segments }>
        <h1 className={ styles.count }>{ total } Accounts</h1>

        <Table
        loading={loading}
        loaderColumns={COLUMNS}
        onSort={onSort}
        initialSortBy="score"
        initialSortDirection="DESC"
        data={groups}
        columns={COLUMNS}
        fixedColumn={true} />
      <div className={styles.footer}>
        <Paginator {...paginator} />
      </div>
      </div>
    )
  }

  onSettingsClick = () => this.setState(prevState => ({ showSettings: !prevState.showSettings }))
  onSave = () => {
    this.setState({ showSettings: false })
  }

  render() {
    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    const { showSettings } = this.state
    const { product } = this.props
    const needsMapping = !product.get('account_id_mapping') || !product.get('account_display_name_mapping')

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

export default Accounts;
