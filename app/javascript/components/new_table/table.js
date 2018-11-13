import React from 'react';
import ReactTable from 'react-table';
import PropTypes from 'prop-types';

import classNames from 'classnames';
import 'react-table/react-table.css';
import styles from './table.scss';

export default class Table extends React.Component {
  constructor(props) {
    super(props);
  }

  static propTypes = {
    columns: PropTypes.array,
    data: PropTypes.array,
    fixedFirstCol: PropTypes.bool,
    defaultSortMethod: PropTypes.func,
  };

  mapColumns(columns) {
    return columns.map(column => ({
      ...column,
      Header: <span>{column.name}</span>,
      Cell: column.render,
      accessor: column.accessor,
    }));
  }
  
  render() {
    const {
      data,
      columns,
      fixedFirstCol,
      defaultSortMethod,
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
        />
      </div>
    )
  }
}
