import PropTypes from 'prop-types';
import React, { Component } from 'react';
import cx from 'classnames'
import { first, omit, keys, debounce, isEqual } from 'underscore';
import { Link } from 'react-router-dom';
import s from './detail.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import getScore from 'components/decorators/get_score';
import getTraits from 'components/decorators/get_traits';
import lookup from 'decorators/lookup';
import { round } from 'util/format';
import Paginator from 'components/paginator';
import EditableText from 'components/editable_text'
import Notice from 'components/core/notice';
import { patch } from 'util/request_helpers';
import EditFilter from 'views/filters/edit';
import PreviewFilter from 'views/filters/preview';
import Filters from 'models/filters';
import Button from 'components/core/new_button'
import { capitalize } from 'lodash';

const SAVE_NAME_FAILURE = 'There was an error updating your segment name.';
const SAVE_NAME_SUCCESS = 'Your segment name has been updated!';
const SAVE_FILTERS_FAILURE = 'There was an error updating your segment condition'
const SAVE_FILTERS_SUCCESS = 'Your segment conditions have been updated! 🎉'
const NON_EVENT_COLUMNS = ['group_name', 'user_id', 'email', 'score', 'id', 'score_change', 'score_yesterday', 'score_last_period'];
const COLUMNS = scope => ([
  ...(
    scope === "user"
    ? ([{
      id: 'id',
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
      render: ({ id, group_name }) => ({ id, name: group_name })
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
]);

@getScore({ loader: 'Loading score...' })
@getTraits({ loader: <h1>Loading traits...</h1> })
@lookup({
  id: 'activity',
  path: ({ score, id }) => `/scores/${score.id}/segments/${id}`,
  params: ({ segmentType }) => ({ [segmentType]: '' })
})
class SegmentsDetail extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };


  static childContextTypes = {
    score: PropTypes.object.isRequired
  }

  componentDidMount() {
    const { activity } = this.props;
    analytics.track('Segment detail page', {
      "Segment name": activity.data.name
    });
  }

  constructor(props) {
    super(props)

    this.state = {
      name: props.activity.data.name,
      viewConditions: false
    }
  }

  componentWillReceiveProps(nextProps) {
    this.setState({ name: nextProps.activity.data.name })

    if (this.props.activity.loading && !nextProps.activity.loading) {
      this.filter = new Filters.parse(nextProps.activity.data.filter, this.props.product)
      this._debounceUpdate = debounce(() => this.forceUpdate(), 500)
      this.filter.on('change', this._debounceUpdate);
      this.filter.on('treeChanged', this._debounceUpdate);
    }
  }

  componentWillUnmount () {
    this.filter.off('change', this._debounceUpdate);
    this.filter.off('treeChanged', this._debounceUpdate);
  }

  getChildContext() {
    return { score: this.props.score }
  }

  onNameChange = name => this.setState({ name })
  onSaveName = name => {
    const { product, match } = this.props
    const url = `/products/${ product.id }/segments/${ match.params.bucket }`
    const params = { name }

    patch(url, params, json => {
      if (json.status && json.status !== 200) {
        this._notice.show(SAVE_NAME_FAILURE, 'error')
      } else {
        this._notice.show(SAVE_NAME_SUCCESS, 'success')
      }
    });
  }

  conditionsChanged = () => !isEqual(this.filter.toJSON(), this.props.filter)
  showConditions = () => this.setState(prevState => ({ viewConditions: true }))
  cancelConditions = () => {
    this.filter = new Filters.parse(this.props.activity.data.filter, this.props.product)
    this._debounceUpdate = debounce(() => this.forceUpdate(), 500)
    this.filter.on('change', this._debounceUpdate);
    this.filter.on('treeChanged', this._debounceUpdate);
    this.setState({ viewConditions: false })
  }
  saveConditions = () => {
    const { product, match, refetch } = this.props
    if (this.filter.validate()) {
      const url = `/products/${product.id}/segments/${match.params.bucket}`;
      const params = {
        filter_definition: this.filter.toJSON()
      }

      patch(url, params, json => {
        if (json.status && json.status !== 200) {
          this._notice.show(SAVE_FILTERS_FAILURE, 'error');
        } else {
          this._notice.show(SAVE_FILTERS_SUCCESS, 'success');
          this.setState({
            viewConditions: false
          }, this.refetch)
        }
      });
    }
  }

  render() {
    const { subscription: { stripe_plan_id } } = this.context;
    const { name, viewConditions, conditionsChanged } = this.state
    const allowedAccounts = stripe_plan_id !== 'watson_monthly' && stripe_plan_id !== 'watson_annual'
    const { score, activity } = this.props;
    const { onSort, loading, data: { total, type, segment = {}, filter = {} }, ...paginator  } = activity;
    const scope = filter.scope || "user"
    const isDefault = type === 'default'
    const user = first(segment) || {};
    const eventNames = keys(omit(user, NON_EVENT_COLUMNS));
    const columns = [
      ...COLUMNS(filter.scope || "user"), ,
      ...eventNames.map(name => ({ name, id: name, render: row => row[name] }))
    ];

    return (
      <div>
        <Heading>
          <Link to={`/segments/${scope}s`}>{ capitalize(scope) } Segments</Link> / <EditableText disabled={isDefault} onEnter={this.onSaveName} onChange={this.onNameChange} text={name}/>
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
        { viewConditions &&
          <div className={s.container}>
            <div className={s.card}>
              <EditFilter allowedAccounts={allowedAccounts} editable={!isDefault} ref={n => { this._editor = n }} filter={this.filter} name={name} previewBeforeSaving />
            </div>
          </div> }
        <div className={s.container}>
          <div className={s.card}>
            { !viewConditions && [
              <h1>{total} { (scope === "account") ? "Accounts" : "Active Users" }</h1>,
              <Table loading={loading} onSort={onSort} data={segment} columns={columns} fixedColumn={true} />,
              <Paginator {...paginator} />
            ] }
            { viewConditions && [
              <h1>Preview { (scope === "account") ? "Accounts" : "Active Users" }</h1>,
              <PreviewFilter filter={this.filter} score={score} prefetch />
            ] }
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
