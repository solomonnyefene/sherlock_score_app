import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { isEmpty, debounce } from 'underscore';
import Table from 'components/table/simple';
import { get } from 'util/request_helpers';
import { round } from 'util/format';

import styles from './preview.scss';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400
  },
  {
    name: 'Score',
    type: 'donut'
  }
];

class PreviewFilter extends Component {
  state = {
    loading: false,
    preview: []
  };

  static propTypes = {
    filter: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired
  };

  constructor ({ filter }) {
    super();

    this._debouncedFetch = debounce(() => this._fetch(), 500);
    filter.on('change', this._debouncedFetch);
    filter.on('treeChanged', this._debouncedFetch);
  }

  componentDidMount() {
    if (this.props.prefetch) {
      this._fetch()
    }
  }

  componentWillUnmount () {
    const { filter } = this.props;

    filter.off('change', this._debouncedFetch);
    filter.off('treeChanged', this._debouncedFetch);
  }

  _fetch () {
    const { score, filter } = this.props;
    const params = window.encodeURIComponent(JSON.stringify(filter.toJSON()));
    const url = `/scores/${score.id}/segments/preview?segment=${params}`;

    if (filter.isValid()) {
      this.setState({ loading: true })
      get(url, ({ preview }) => this.setState({ preview, loading: false, }));
    } else {
      // Force an update to make sure we show the hint.
      this.setState({ preview: [] })
    }
  }

  render () {
    const { filter } = this.props;
    const { preview = [], loading } = this.state;
    const data = preview.map(({ id, email, score }) => [
      { id, email }, round(score * 100, 1)
    ]);

    return (
        <Table emptyMessage={ (!filter.isEmpty() && !filter.isValid()) ? "Something's up with your filter..." : 'No results.' } loading={loading} loaderRowCount={5} data={data} columns={COLUMNS} />
    );
  }
}

export default PreviewFilter;
