import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { isEmpty, debounce } from 'underscore';
import Table from 'components/table/simple';
import { get } from 'util/request_helpers';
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

class PreviewFilter extends Component {
  state = {
    loading: false,
    preview: []
  };

  static propTypes = {
    filter: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    scope: PropTypes.string.isRequired,
  };

  constructor ({ filter }) {
    super();

    this._debouncedFetch = debounce(() => this._fetch(), 500);
  }

  componentDidMount () {
    if (this.props.prefetch) {
      this._fetch()
    }
  }

  componentDidUpdate (prevProps) {
    if (JSON.stringify(this.props.filter) !== JSON.stringify(prevProps.filter)) {
      prevProps.filter.off('change', this._debouncedFetch);
      prevProps.filter.off('treeChanged', this._debouncedFetch);

      this._fetch();
    }
  }

  _fetch () {
    const { score, scope, filter } = this.props;
    const json = { ...filter.toJSON(), scope };
    const params = window.encodeURIComponent(JSON.stringify(json));
    const url = `/app/scores/${score.id}/previews?segment=${params}`;

    if (filter.isValid) {
      this.setState({ loading: true })
      get(url, ({ preview }) => this.setState({ preview, loading: false, }));
    } else {
      // Force an update to make sure we show the hint.
      this.setState({ preview: [] })
    }
  }

  render () {
    const { filter, scope } = this.props;
    const { preview = [], loading } = this.state;

    if (!filter.isValid) {
      return null;
    }

    return (
      <Table
        emptyMessage='No results.'
        loading={loading}
        loaderRowCount={5}
        data={preview}
        columns={COLUMNS[scope]}
      />
    );
  }
}

export default PreviewFilter;
