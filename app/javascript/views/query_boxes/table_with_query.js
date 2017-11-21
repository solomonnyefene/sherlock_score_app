import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/km_table';
import QueryPaginator from 'components/query_paginator';
import QueryBox from './query_box';

class TableWithQuery extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    columnDescriptors: PropTypes.array.isRequired
  };

  _renderResults ({ name, columnDescriptors, [name]: { results: { data } } }) {
    return (
      <div>
        <Table columnDescriptors={columnDescriptors} rows={data} />
        <div className="content-row">
          <QueryPaginator name={name} />
        </div>
      </div>
    );
  }

  render () {
    return <QueryBox {...this.props} renderer={this._renderResults} />;
  }
}

export default TableWithQuery;
