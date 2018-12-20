import React, { Fragment } from 'react';
import ReactTable from 'react-table';
import ReactTooltip from 'react-tooltip';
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
    thin: PropTypes.bool,
  };

  mapColumns(columns) {
    return columns.map(column => ({
      ...column,
      Cell: column.render,
      accessor: column.accessor,
      Header: this.renderHeader(column),
    }));
  }

  renderHeader(column) {
    const { id, header, tooltip } = column;
    const defaultHeader = <span>{column.name}</span>;
    const component = header || defaultHeader;

    return (
      <Fragment>
        { component }
        {
          tooltip && (
            <Fragment>
              <ReactTooltip
                id={`tooltip-${id}`}
                effect="solid"
              >
                <div className="tooltip-container">
                  { tooltip }
                </div>
              </ReactTooltip>
              <div
                data-tip
                data-for={`tooltip-${id}`}
                className="tooltip-icon"
              >
                <i className="fa fa-info-circle" />
              </div>
            </Fragment>
          )
        }
      </Fragment>
    );
  }
  
  render() {
    const {
      data,
      total,
      columns,
      fixedFirstCol,
      thin,
    } = this.props;

    const classes = classNames({
      fixed: fixedFirstCol,
      thin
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
