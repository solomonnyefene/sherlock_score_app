import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { withRouter } from 'react-router';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import Actions from 'components/table/cells/actions';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import LoadingTable from 'components/loading_table';
import buttonStyles from 'views/filters/edit_filter_button.scss';
import { destroy } from 'util/request_helpers';
import { kebabCase } from 'lodash';

const NAME_TO_BUCKET = {
  'Least Engaged': 1,
  'Passive': 2,
  'Engaged': 3,
  'Most Engaged': 4,
};

const COLUMNS = [
  {
    id: 'name',
    name: 'Segment',
    render: ({ type, name, id }) => <Link to={`/segments/${ type === 'default' ? kebabCase(name) : id }`}>{name}</Link>
  },
  {
    id: 'count',
    name: 'Active Users',
    render: ({ count }) => count
  },
  {
    id: 'average_score',
    name: 'Avg Score',
    type: 'donut',
    render: ({ average_score }) => average_score
  }
];

const Loading = () => (
  <div>
    <Heading>
      Segments
    </Heading>
    <div className={styles.content}>
      <div className={styles.segments}>
        <LoadingTable columns={COLUMNS} rows={4} />
      </div>
    </div>
  </div>
);

@getScore({ loader: <Loading /> })
@lookup({
  id: 'segments',
  path: ({ score }) => `/scores/${score.id}/segments`,
  loader: <Loading />
})
class Overview extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    segments: PropTypes.array.isRequired,
    events: PropTypes.object.isRequired,
    history: PropTypes.object.isRequired
  };

  _deleteSegment ({ id }) {
    const { product } = this.props;
    const isSure = confirm('Are you sure you want to delete this segment?');

    if (isSure) {
      destroy(`/products/${product.id}/segments/${id}`, () => {
        window.location.reload();
      });
    }
  }

  render () {
    const { segments, onSort, history, product } = this.props;
    const actions = [
      {
        value: 'edit',
        text: 'Edit',
        onChange: ({ id }) => history.push(`/segments/${id}/edit`)
      },
      {
        value: 'delete',
        text: 'Delete',
        onChange: ({ id }) => this._deleteSegment({ id })
      }
    ];
    const columns = [
      ...COLUMNS,
      {
        id: 'actions',
        name: 'Actions',
        type: 'actions',
        render: ({ id }) => ({ disabled: !id, actions, rowData: { id } })
      }
    ];

    return (
      <div>
        <Heading>
          Segments
          <div className={styles.editContainer}>
            <Link
              className={buttonStyles.filterButton}
              to='/segments/new'
            >
              Create Segment
            </Link>
          </div>
        </Heading>
        <div className={styles.content}>
          <div className={styles.segments}>
            <Table onSort={onSort} columns={columns} data={segments} />
          </div>
        </div>
      </div>
    );
  }
}

export default withRouter(Overview);
