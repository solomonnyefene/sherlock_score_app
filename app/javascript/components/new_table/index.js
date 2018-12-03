import React from 'react';
import ReactTable from 'react-table';
import PropTypes from 'prop-types';
import classNames from 'classnames';

import './table.scss';
import 'react-table/react-table.css';
import Paginator from './components/paginator';

export default class Table extends React.Component {
  constructor(props) {
    super(props);
  }

  static propTypes = {
    data: PropTypes.array,
    total : PropTypes.number,
    columns: PropTypes.array,
    fixedFirstCol: PropTypes.bool,
  };

  mapColumns(columns) {
    const defaultHeader = <span>{column.name}</span>;

    return columns.map(column => ({
      ...column,
      Cell: column.render,
      accessor: column.accessor,
      Header: column.header || defaultHeader,
    }));
  }
  
  render() {
    const {
      data,
      total,
      columns,
      fixedFirstCol,
    } = this.props;

    const classes = classNames({
      fixed: fixedFirstCol
    });

    return (
      <div>
        <ReactTable
          {...this.props}
          className={classes}
          data={data}
          total={total}
          columns={this.mapColumns(columns)}
          showPageSizeOptions={false}
          PaginationComponent={Paginator}
        />
      </div>
    )
  }
}
