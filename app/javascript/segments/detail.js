import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import cx from 'classnames';
import { first, omit, keys, debounce, isEqual } from 'underscore';
import { Link } from 'react-router-dom';
import s from './detail.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import getEvents from 'components/decorators/get_events';
import getTraits from 'components/decorators/get_traits';
import lookup from 'decorators/lookup';
import { round } from 'util/format';
import Paginator from 'components/paginator';
import EditableText from 'components/editable_text';
import Notice from 'components/core/notice';
import { patch } from 'util/request_helpers';
import EditFilter from 'views/filters/edit';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';
import Button from 'components/core/new_button';
import { capitalize } from 'lodash';
import gql from 'graphql-tag';
import { graphql } from 'react-apollo';
import { injectStores } from 'lib/stores';

const QUERY = gql`
  query Segment($id: Int!, $scoreId: Int!, $first: Int, $after: Int, $by: String, $order: Order) {
    segment(id: $id, score_id: $scoreId) {
      id
      name
      kind
      scope
      filterDefinition: filter_definition
      activeSubjectCount: active_subject_count
      activeSubjects: active_subjects(first: $first, after: $after, by: $by, order: $order) {
        total
        first
        after
        order
        by
        results {
          __typename
          id
          score
          ... on User {
            email
            score_change
            score_last_period
            events {
              name
              count
            }
          }
          ... on Account {
            name
            score_change
            score_last_period
            events {
              name
              count
            }
          }
        }
      }
    }
  }
`;

const SAVE_NAME_FAILURE = 'There was an error updating your segment name.'
const SAVE_NAME_SUCCESS = 'Your segment name has been updated!'
const SAVE_FILTERS_FAILURE = 'There was an error updating your segment condition'
const SAVE_FILTERS_SUCCESS = 'Your segment conditions have been updated! 🎉'
const NON_EVENT_COLUMNS = ['name', 'user_id', 'email', 'score', 'id', 'score_change', 'score_yesterday', 'score_last_period']
const COLUMNS = scope => ([
  ...(
    scope === "user"
    ? ([{
      id: 'email',
      name: 'Identity',
      type: 'identity',
      width: 400,
      render: ({ id, email }) => ({ id, email })
    }])
    : ([{
      id: 'id',
      name: 'Account',
      type: 'company',
      width: 400,
      render: ({ id, name }) => ({ id, name: name })
    }])
  ),
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    render: ({ score, score_change, score_last_period }) => ({ score, score_change, score_last_period })
  }
])

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore, id }) => ({
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId,
    first: 50,
    after: 0,
    by: 'score',
    order: 'DESC'
  }
});

@getEvents()
@getTraits({ loader: <h1>Loading traits...</h1> })
@injectStores(stores)
@observer
@graphql(QUERY, { options })
class SegmentsDetail extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
    data: PropTypes.object.isRequired
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  constructor(props) {
    super(props);

    this.state = {
      name: '',
      viewConditions: false
    };
  }

  componentWillUpdate(nextProps) {
    if (this.props.data.loading && !nextProps.data.loading) {
      this.setState({ name: nextProps.data.segment.name })

      this.filter = new Filters.parse(nextProps.data.segment.filterDefinition, nextProps.product)
      this._debounceUpdate = debounce(() => this.forceUpdate(), 500)
      this.filter.on('change', this._debounceUpdate)
      this.filter.on('treeChanged', this._debounceUpdate)

      analytics.track('Account detail viewed', {
        "Segment name": nextProps.data.segment.name
      })
    }
  }

  componentWillUnmount () {
    this.filter.off('change', this._debounceUpdate)
    this.filter.off('treeChanged', this._debounceUpdate)
  }

  onNameChange = name => this.setState({ name })
  onSaveName = name => {
    const { product, id } = this.props
    const url = `/products/${ product.id }/segments/${ id }`
    const params = { name }

    patch(url, params, json => {
      if (json.status && json.status !== 200) {
        this._notice.show(SAVE_NAME_FAILURE, 'error')
      } else {
        this._notice.show(SAVE_NAME_SUCCESS, 'success')
      }
    })
  }

  conditionsChanged = () => !isEqual(this.filter.toJSON(), this.props.filter)
  showConditions = () => this.setState(prevState => ({ viewConditions: true }))
  cancelConditions = () => {
    this.filter = new Filters.parse(this.props.data.segment.filterDefinition, this.props.product)
    this._debounceUpdate = debounce(() => this.forceUpdate(), 500)
    this.filter.on('change', this._debounceUpdate)
    this.filter.on('treeChanged', this._debounceUpdate)
    this.setState({ viewConditions: false })
  }
  saveConditions = () => {
    const { product, id } = this.props
    if (this.filter.validate()) {
      const url = `/products/${product.id}/segments/${ id }`
      const params = {
        filter_definition: this.filter.toJSON()
      }

      patch(url, params, json => {
        if (json.status && json.status !== 200) {
          this._notice.show(SAVE_FILTERS_FAILURE, 'error')
        } else {
          this._notice.show(SAVE_FILTERS_SUCCESS, 'success')
          this.setState({
            viewConditions: false
          }, this.refetch)
        }
      })
    }
  }

  onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
    variables: { by: sortBy, order: sortDirection },
    updateQuery: (prev, { fetchMoreResult }) => {
      if (!fetchMoreResult) {
        return prev
      }

      return {
        ...prev,
        segment: {
          ...prev.segment,
          activeSubjects: fetchMoreResult.segment.activeSubjects
        }
      }
    }
  })

  onPageChange = page => {
    const { segment } = this.props.data
    this.props.data.fetchMore({
      variables: {
        after: (page * segment.activeSubjects.first) - segment.activeSubjects.first,
        first: segment.activeSubjects.first,
        by: segment.activeSubjects.by,
        order: segment.activeSubjects.order
      },
      updateQuery: (prev, { fetchMoreResult }) => {
        if (!fetchMoreResult) {
          return prev
        }

        return {
          ...prev,
          segment: {
            ...prev.segment,
            activeSubjects: fetchMoreResult.segment.activeSubjects
          }
        }
      }
    })
  }

  render () {
    const { subscription: { stripe_plan_id } } = this.context
    const { name, viewConditions } = this.state
    const { scoresStore, data } = this.props
    const { networkStatus, error, segment } = data
    switch (networkStatus) {
      case 1:
        return "Loading...."
      case 8:
        console.error('[Segment > Detail] ', error)
    }

    // Helper constants
    const allowedAccounts = stripe_plan_id !== 'watson_monthly' && stripe_plan_id !== 'watson_annual'
    const isDefault = segment.kind === 'default'

    let columns = COLUMNS(segment.scope)
    if (first(segment.activeSubjects.results)) {
      const eventColumns = first(segment.activeSubjects.results).events
        .filter(e => NON_EVENT_COLUMNS.indexOf(e.name) == -1)
        .map(e => ({
          id: e.name,
          name: e.name,
          type: 'number',
          width: 150,
          render: row => {
            const event = row.events.find(x => x.name === e.name)
            if (event) {
              return round(event.count, 0)
            }
          }
        }))

        columns = [...columns, ...eventColumns]
    }

    return (
      <div>
        <Heading>
          <Link to={`/segments/${segment.scope}s`}>{ capitalize(segment.scope) } Segments</Link> / <EditableText disabled={isDefault} onEnter={this.onSaveName} onChange={this.onNameChange} text={name}/>
          { !viewConditions &&
            <Button disabled={!this.filter} onClick={this.showConditions} className={s.headingBtn}>Show conditions</Button> }
          { viewConditions && !isDefault &&
            <div className={s.headingBtn}>
              <Button onClick={this.cancelConditions}>Cancel</Button>
              <Button disabled={!this.conditionsChanged() || !this.filter.isValid()} onClick={this.saveConditions}>Save Conditions</Button>
            </div> }
          { viewConditions && isDefault && <Button onClick={this.cancelConditions} className={s.headingBtn}>Hide conditions</Button> }
        </Heading>
        <Notice ref={notice => this._notice = notice} />
        {viewConditions && (
          <div className={s.container}>
            <div className={s.card}>
              <EditFilter
                score={scoresStore.currentScore}
                allowedAccounts={allowedAccounts}
                editable={!isDefault}
                ref={n => { this._editor = n }}
                filter={this.filter}
                name={name}
                previewBeforeSaving
              />
            </div>
          </div>
        )}
        <div className={s.container}>
          <div className={s.card}>
            {!viewConditions && (
              <div>
                <h1>
                  {segment.activeSubjects.total}
                  {' '}
                  {segment.scope === 'account' ? 'Accounts' : 'Active Users'}
                </h1>
                <Table
                  onSort={this.onSort}
                  data={segment.activeSubjects.results}
                  columns={columns}
                  fixedColumn={true}
                />
              </div>
            )}
            {viewConditions && (
              <div>
                <h1>
                  Preview
                  {' '}
                  {segment.scope === 'account' ? 'Accounts' : 'Active Users'}
                </h1>
                <PreviewFilter
                  filter={this.filter}
                  score={scoresStore.currentScore}
                  prefetch
                />
              </div>
            )}
          </div>
          <Paginator
            onPageChange={this.onPageChange}
            total={segment.activeSubjects.total}
            perPage={segment.activeSubjects.first}
            totalPages={Math.ceil(segment.activeSubjects.total / segment.activeSubjects.first)}
            currentPage={(segment.activeSubjects.after + segment.activeSubjects.first) / segment.activeSubjects.first}
          />
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
