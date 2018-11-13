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
      accessor: column.render
    }));
  }

  handleTableSort = (aElement, bElement) => {
    let a = aElement.props.value;
    let b = bElement.props.value;

    a = a === null || a === undefined ? -Infinity : a;
    b = b === null || b === undefined ? -Infinity : b;

    a = typeof a === "string" ? a.toLowerCase() : a;
    b = typeof b === "string" ? b.toLowerCase() : b;

    console.log('vaaa', a, b)

    if (a > b) {
      return 1;
    }

    if (a < b) {
      return -1;
    }

    return 0;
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
        {/* <div className={styles.tableHeader}>
          <h5>
            Header
          </h5>
        </div>
        <div className={styles.shadow} /> */}
        <ReactTable
          {...this.props}
          className={classes}
          data={data}
          columns={this.mapColumns(columns)}
          defaultSortMethod={defaultSortMethod || this.handleTableSort}
        />
      </div>
    )
  }
}
