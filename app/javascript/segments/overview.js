import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { withRouter } from 'react-router';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import Actions from 'components/table/cells/actions';
import getScore from 'components/decorators/get_score';
import compose from 'decorators/compose'
import lookup from 'decorators/lookup';
import LoadingTable from 'components/loading_table';
import TooltipButton from 'components/core/tooltip_button';
import MaterialIcon from 'material-icons-react';
import buttonStyles from 'views/filters/edit_filter_button.scss';
import { destroy } from 'util/request_helpers';
import { capitalize, kebabCase, noop } from 'lodash';

const LINGO = {
  "user": {
    title: "User Segments",
    activeCol: "Active Users"
  },
  "account": {
    title: "Account Segments",
    activeCol: "Accounts"
  }
}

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

const COLUMNS = ({ scope = "user", deleteAction, history }) => ([
  {
    id: 'name',
    name: 'Segment',
    render: ({ type, name, id }) => <Link to={`/segments/${ id }`}>{name}</Link>
  },
  {
    id: 'count',
    name: LINGO[scope].activeCol,
    render: ({ count }) => count
  },
  {
    id: 'average_score',
    name: 'Avg Score',
    type: 'donut',
    render: ({ average_score }) => average_score
  },
  {
    id: 'actions',
    name: 'Actions',
    type: 'actions',
    loading: ({ type }) => !type,
    render: ({ id, type }) => ({ disabled: type === 'default', actions: actions({ id, deleteAction, history }), rowData: { id }, message: 'default' })
  }
]);

const Loading = () => (
  <div>
    <Heading>
      Segments
    </Heading>
    <div className={styles.content}>
      <div className={styles.segments}>
        <LoadingTable columns={COLUMNS(noop)} rows={4} />
      </div>
    </div>
  </div>
);

@compose(
  getScore({ loader: <Loading /> }),
  lookup({
    id: 'segmentMetadataQuery',
    loader: <Loading />,
    path: ({ score }) => `/scores/${score.id}/segments`,
    params: {
      metadata: true
    }
  }),
  lookup({
    id: 'segmentDataQuery',
    async: true,
    path: ({ score }) => `/scores/${score.id}/segments`
  })
)
class Overview extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    segments: PropTypes.array.isRequired,
    events: PropTypes.object.isRequired,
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

  state = {
    scope: "user"
  }

  componentDidMount() {
    analytics.track('Segment tab viewed');
  }

  _toggleScope = () => {
    const oppScope = this.state.scope === "user" ? "account" : "user"
    this.setState({ scope: oppScope })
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

  _renderDisabledButton = () => {
    return (
      <div>
        <TooltipButton title='You have met your allowance of custom segments.'>
          ?
        </TooltipButton>
        <Link
          className={buttonStyles.disabledFilterButton}
          onClick={e => e.preventDefault()}
          to='/segments/new'
          disabled
        >
          Create Segment
        </Link>
      </div>
    );
  }

  _renderCreateSegmentButton = () => {
    return (
      <Link
        className={buttonStyles.filterButton}
        to='/segments/new'
      >
        Create Segment
      </Link>
    );
  }

  render () {
    const { scope } = this.state
    const oppScope = scope === "user" ? "account" : "user"
    const { segmentMetadataQuery, segmentDataQuery, history, product } = this.props;
    const { subscription: { stripe_plan_id }, account: { custom_segments_allowed } } = this.context;
    const isAtCap = segmentMetadataQuery.data.segments.length >= custom_segments_allowed;
    const allowedAccounts = stripe_plan_id !== 'watson_monthly' && stripe_plan_id !== 'watson_annual'
    // Filter segments by scope. If there's no scope it's pre "acccount-segments" and is
    // defaulted to user.
    const segments = (segmentDataQuery.data.segments || segmentMetadataQuery.data.segments)
      .filter(s => s.filter_definition.scope === scope || (!s.filter_definition.scope && scope === "user") )

    return (
      <div>
        <Heading>
          { LINGO[scope].title }
          { allowedAccounts && <a className={styles.scopeToggle} onClick={this._toggleScope}>Switch to { LINGO[oppScope].title }</a> }
          <div className={styles.editContainer}>
            {isAtCap ? this._renderDisabledButton() : this._renderCreateSegmentButton()}
          </div>
        </Heading>
        <div className={styles.content}>
          <div className={styles.segments}>
            <Table onSort={segmentDataQuery.onSort} columns={COLUMNS({ scope, deleteAction: this._deleteSegment, history })} data={segments} />
          </div>
        </div>
      </div>
    );
  }
}

export default withRouter(Overview);
