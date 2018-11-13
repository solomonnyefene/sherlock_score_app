import React from 'react';
import ReactTable from 'react-table';
import PropTypes from 'prop-types';

import classNames from 'classnames';
import 'react-table/react-table.css';
import styles from './table.scss';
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
    return columns.map(column => ({
      ...column,
      Cell: column.render,
      accessor: column.accessor,
      Header: <span>{column.name}</span>,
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
          columns={this.mapColumns(columns)}
          showPageSizeOptions={false}
          pageSizeOptions={total ? [total] : null}
          PaginationComponent={Paginator}
        />
      </div>
    )
  }
}
