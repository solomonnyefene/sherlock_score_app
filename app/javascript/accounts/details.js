import React, { Component } from 'react';
import PropTypes from 'prop-types';
import styles from './details.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import { omit, keys } from 'underscore';
import Hero from 'components/hero';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { numeric, round } from 'util/format';

const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score', 'score_yesterday', 'score_last_period', 'score_change'];
const COLUMNS = [
  {
    id: 'email',
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: "Change",
    type: 'scoreChange',
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  }
];
const LOADER_EVENTS = [
  {
    name: 'Event A'
  },
  {
    name: 'Event B'
  },
  {
    name: 'Event C'
  },
  {
    name: 'Event D'
  }
];

@getScore()
@lookup({
  id: 'groupsQuery',
  path: ({ score, match }) => `/scores/${ score.id }/groups/${ match.params.groupId }`,
  sortBy: 'score',
  sortDirection: 'DESC',
  skip: (p, s, context) => {
    const { stripe_plan_id } = context.subscription
    return (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual')
  }
})
export default class AccountDetails extends Component {

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  componentDidMount() {
    const { groupsQuery = {} } = this.props;
    const { data = {} } = groupsQuery;
    const { traits = [] } = data;
    const name = traits.find(t => t.name === 'name') || {};
    analytics.track('Account detail page viewed', {
      "Account name": name.value
    });
  }

  render() {
    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }
    const { match, score, groupsQuery = {} } = this.props
    const { loading, data = {}, onSort, ...paginator } = groupsQuery
    const { excluded, breakdown = [], activeUsers, total, traits = [], scoreTrend = {} } = data
    const name = traits.find(t => t.name === 'name') || {}

    const [result = {}] = breakdown;
    const eventNames = keys(omit(result, NON_EVENT_COLUMNS));

    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({
        id: name,
        name,
        type: 'number',
        width: 150,
        render: row => round(row[name], 0)
      }))
    ];

    return (
      <div>
        <Hero excluded={excluded} id={match.params.groupId} scoreId={score.id} scope="account" header={name.value} score={round(scoreTrend.score_today * 100, 1) || 0} scoreEmoji={''} showAvatar={true} />

        <div className={styles.container}>
          <div className={classNames(styles.people, styles.cell)}>
            <h1 className={ styles.count }>
              <span className={ styles.activeUsers }>{ activeUsers } Active Users</span>
              <span className={ styles.totalUsers }>{ total } total</span>
            </h1>
            <Table
            loading={loading}
            loaderColumns={COLUMNS}
            onSort={onSort}
            initialSortBy="score"
            initialSortDirection="DESC"
            data={breakdown}
            columns={columns}
            fixedColumn={true} />
          <div className={styles.footer}>
            <Paginator {...paginator} />
          </div>
          </div>
        </div>
      </div>
    )
  }
}
