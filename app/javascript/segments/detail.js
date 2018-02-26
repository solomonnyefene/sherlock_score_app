import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { first, omit, keys } from 'underscore';
import { Link } from 'react-router-dom';
import styles from './detail.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import { get } from 'util/request_helpers';
import { round } from 'util/format';
import Paginator from 'components/paginator';
import EditableText from 'components/editable_text'
import Notice from 'components/core/notice';
import { patch } from 'util/request_helpers';

const SAVE_NAME_FAILURE = 'There was an error updating your segment name.';
const SAVE_NAME_SUCCESS = 'Your segment name has been updated!';

const NON_EVENT_COLUMNS = ['user_id', 'email', 'score', 'id', 'score_change', 'score_yesterday', 'score_last_period'];

const COLUMNS = [
  {
    id: 'id',
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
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
];

@getScore({ loader: 'Loading score...' })
@lookup({
  id: 'activity',
  path: ({ id }) => `/segments/${ id }`,
  params: ({ segmentType }) => ({ [segmentType]: '' })
})
class SegmentsDetail extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  constructor(props) {
    super(props)

    this.state = {
      name: props.name
    }
  }

  componentWillReceiveProps(nextProps) {
    this.setState({ name: nextProps.name })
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

  render() {
    const { name } = this.state
    const { total, segment, onSort, loading } = this.props;
    const user = first(segment) || {};
    const eventNames = keys(omit(user, NON_EVENT_COLUMNS));
    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({ name, id: name, render: row => row[name] }))
    ];

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / <EditableText onEnter={this.onSaveName} onChange={this.onNameChange} text={name}/></Heading>
        <Notice ref={notice => this._notice = notice} />
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1>{total} Active Users</h1>
            <Table loading={loading} onSort={onSort} data={segment} columns={columns} fixedColumn={true} />
            <Paginator {...this.props} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
