import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { Link } from 'react-router-dom';
import { withRouter } from 'react-router';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import LoadingTable from 'components/loading_table';
import TooltipButton from 'components/core/tooltip_button';
import buttonStyles from 'views/filters/edit_filter_button.scss';
import { destroy } from 'util/request_helpers';
import { noop } from 'lodash';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { injectStores } from 'lib/stores';
import { round } from 'util/format';
import {
  APOLLO_LOADING, APOLLO_SET_VARIABLES, APOLLO_FETCH_MORE, APOLLO_REFETCH,
  APOLLO_POLL, APOLLO_READY, APOLLO_ERROR
} from 'constants/apollo';

const QUERY = gql`
  query Segment($scoreId: Int!) {
  	segments(score_id: $scoreId) {
      id
      name
      type: kind
      filterDefinition: filter_definition
      summary {
        count
        avgScore: avg_score
      }
    }
  }
`;

const LINGO = {
  "users": {
    title: "User Segments",
    activeCol: "Active Users"
  },
  "accounts": {
    title: "Account Segments",
    activeCol: "Accounts"
  }
};

const actions = ({ id, deleteAction, history }) => ([
  {
    value: 'edit',
    text: 'Edit',
    onChange: ({ id }) => history.push(`/segments/${id}`)
  },
  {
    value: 'delete',
    text: 'Delete',
    onChange: ({ id }) => deleteAction({ id })
  }
]);

const stores = {
  scoresStore: 'scoresStore',
};

const options = ({ scoresStore }) => ({
  variables: {
    scoreId: scoresStore.currentScoreId
  }
});

// TODO: Scoping links on detail pages to /score/:id
// TODO: Checking if the query namespace broke anything
// TODO: GraphQL controller returns JSON not HTML
@injectStores(stores)
@observer
@graphql(QUERY, { options })
class Overview extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.string.isRequired,
    product: PropTypes.object.isRequired,
    data: PropTypes.object.isRequired,
    history: PropTypes.object.isRequired
  };

  static contextTypes = {
    account: PropTypes.object,
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  componentDidMount () {
    analytics.track('Segment tab viewed');
  }

  _getColumns ({ scope = "users", deleteAction, history }) {
    const { scoresStore } = this.props;

    return [
      {
        id: 'name',
        name: 'Segment',
        render: ({ type, name, id }) => (
          <Link to={`/scores/${scoresStore.currentScoreId}/segments/${id}`}>
            {name}
          </Link>
        )
      },
      {
        id: 'count',
        name: LINGO[scope].activeCol,
        render: ({ summary }) => summary.count
      },
      {
        id: 'average_score',
        name: 'Avg Score',
        type: 'donut',
        render: ({ summary }) => round(summary.avgScore * 100, 1)
      },
      {
        id: 'actions',
        name: 'Actions',
        type: 'actions',
        loading: ({ type }) => !type,
        render: ({ id, type }) => ({
          disabled: type === 'default',
          actions: actions({ id, deleteAction, history }),
          rowData: { id },
          message: 'default'
        })
      }
    ];
  }

  _deleteSegment = ({ id }) => {
    const { product } = this.props;
    const isSure = confirm('Are you sure you want to delete this segment?');

    if (isSure) {
      destroy(`/products/${product.id}/segments/${id}`, () => {
        window.location.reload();
      });
    }
  }

  _renderDisabledButton () {
    const { scoresStore } = this.props;

    return (
      <div>
        <TooltipButton title='You have met your allowance of custom segments.'>
          ?
        </TooltipButton>
        <Link
          className={buttonStyles.disabledFilterButton}
          onClick={e => e.preventDefault()}
          to={`/scores/${scoresStore.currentScoreId}/segments/new`}
          disabled
        >
          Create Segment
        </Link>
      </div>
    );
  }

  _renderCreateSegmentButton () {
    const { scoresStore } = this.props;

    return (
      <Link
        className={buttonStyles.filterButton}
        to={`/scores/${scoresStore.currentScoreId}/segments/new`}
      >
        Create Segment
      </Link>
    );
  }

  _renderError () {
    console.error('[Segment Overview]', this.props.error);

    return (
      <Heading>There was an error loading your segments.</Heading>
    );
  }

  _renderLoading () {
    return (
      <div>
        <Heading>Segments</Heading>
        <div className={styles.content}>
          <div className={styles.segments}>
            <LoadingTable columns={this._getColumns({})} rows={4} />
          </div>
        </div>
      </div>
    );
  }

  _renderDetails () {
    const { subscription: { stripe_plan_id }, account: { custom_segments_allowed } } = this.context
    const { scope, scoresStore, data: { segments } } = this.props
    const oppositeScope = scope === 'users' ? 'accounts' : 'users';
    const isAtCap = segments.length >= custom_segments_allowed;
    const allowedAccounts = stripe_plan_id !== 'watson_monthly' && stripe_plan_id !== 'watson_annual'
    const columns = this._getColumns({
      scope,
      deleteAction: this._deleteSegment,
      history
    });

    // Filter segments by scope. If there's no scope it's pre 'acccount-segments'
    // and is defaulted to user.
    const filteredSegments = segments.filter(segment => {
      const filter = JSON.parse(segment.filterDefinition);

      return (
        filter.scope === scope.substring(0, scope.length - 1) ||
        (!filter.scope && scope.substring(0, scope.length - 1) === 'user')
      );
    })

    return (
      <div>
        <Heading>
          {LINGO[scope].title}
          {allowedAccounts && (
            <Link
              className={styles.scopeToggle}
              to={`/scores/${scoresStore.currentScoreId}/segments/${oppositeScope}`}
            >
              Switch to {LINGO[oppositeScope].title}
            </Link>
          )}
          <div className={styles.editContainer}>
            {isAtCap ?
              this._renderDisabledButton() :
              this._renderCreateSegmentButton()
            }
          </div>
        </Heading>
        <div className={styles.content}>
          <div className={styles.segments}>
            <Table
              onSort={noop}
              columns={columns}
              data={filteredSegments}
            />
          </div>
        </div>
      </div>
    );
  }

  render () {
    switch (this.props.data.networkStatus) {
      case APOLLO_LOADING:
      case APOLLO_SET_VARIABLES:
      case APOLLO_FETCH_MORE:
      case APOLLO_REFETCH:
      case APOLLO_POLL:
        return this._renderLoading();
      case APOLLO_READY:
        return this._renderDetails();
      case APOLLO_ERROR:
        return this._renderError();
      default:
        return null;
    }
  }
}

export default withRouter(Overview);
