import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import { round } from 'util/format';

import styles from './preview.scss';

const COLUMNS = {
  user: [
    {
      name: 'Identity',
      type: 'identity',
      width: 400,
      render: ({ id, email, tracking_id }) => ({ id, email, tracking_id })
    },
    {
      name: 'Score',
      type: 'donut',
      render: ({ score }) => round(score * 100, 1)
    }
  ],
  account: [
    {
      name: 'Account',
      type: 'company',
      width: 400,
      render: ({ id, name }) => ({ id, name })
    },
    {
      name: 'Score',
      type: 'donut',
      render: ({ score }) => round(score * 100, 1)
    }
  ]
};

class Preview extends Component {
  static propTypes = {
    results: PropTypes.arrayOf(PropTypes.object).isRequired,
    loading: PropTypes.bool,
    scope: PropTypes.string.isRequired,
  };

  static defaultProps = {
    loading: false,
  };

  render () {
    const { results, scope, loading } = this.props;

    return (
      <Table
        emptyMessage="No results."
        loading={loading}
        loaderRowCount={5}
        data={results}
        columns={COLUMNS[scope]}
      />
    );
  }
}

export default Preview;
