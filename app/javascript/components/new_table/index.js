import React, { Fragment } from 'react';
import ReactTable, { ReactTableDefaults } from 'react-table';
import ReactTooltip from 'react-tooltip';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import noop from 'lodash/noop';

import Paginator from 'components/new_table/components/paginator';
import styles from './index.scss';
import ColumnSelector from 'components/new_table/components/column_selector';

export default class Table extends React.Component {
  static propTypes = {
    data: PropTypes.array,
    total : PropTypes.number,
    columns: PropTypes.array,
    sortable: PropTypes.bool,
    fixedColumn: PropTypes.bool,
    selectColumns: PropTypes.bool,
    onChangeColumnSelection: PropTypes.func,
    columnSelectionHeader: PropTypes.string,
  };

  static defaultProps = {
    sortable: true,
    onChangeColumnSelection: noop,
  };

  state = {
    columns: this.props.columns,
    columnsMapped: false
  }

  componentDidMount() {
    this.setState({
      columns: this.mapColumns(this.state.columns)
    }, () => this.setState({columnsMapped: true}));
  }

  mapColumns(columns) {
    this.setState({columnsMapped: false});
    return columns.map(column => ({
      ...column,
      Cell: column.render,
      accessor: column.accessor,
      Header: this.renderHeader(column)
    }));
  }

  toggleColumns = (selectedCol) => {
    const { columns } = this.state;

    const cols = columns.map((col, index) => {
      return columns.indexOf(selectedCol) === index 
        ? { ...col, show: !col.show }
        : col;
    });

    this.setState({ columns: cols });
    this.props.onChangeColumnSelection(cols);
  }

  renderHeader(column) {
    const { id, header, tooltip } = column;
    const defaultHeader = <span className={styles.th}>{column.name}</span>;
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
                <div className={styles.tooltipContainer}>
                  { tooltip }
                </div>
              </ReactTooltip>
              <div
                data-tip
                data-for={`tooltip-${id}`}
                className={styles.tooltipIcon}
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
      loading,
      noDataText,
      title,
      selectColumns,
      columnSelectionHeader,
    } = this.props;

    const empty = !loading && !data.length;
    const hideNoData = noDataText === null;
    return (
      <Fragment>
        <div className={styles.tableHeader}>
          {title && <div className={styles.tableTitle}>
          <h5>{title}</h5>
          </div>}
          {selectColumns && <ColumnSelector
            options={this.state.columns}
            onChange={option => this.toggleColumns(option)}
            dropdownHeader={columnSelectionHeader}
          />}
        </div>
        <ReactTable
          defaultSortDesc
          resizable={false}
          multiSort={false}
          loadingText={<span className="fa fa-circle-notch fa-spin"/>}
          noDataText="No results found."

          getProps={() => ({ className: styles.wrapper })}
          getTableProps={() => ({ className: styles.table })}
          getTheadProps={() => ({ className: styles.thead })}
          getTheadTrProps={() => ({ className: styles.theadTr })}
          getTheadThProps={(state, rowInfo, column) => {
            const { sorted } = state;
            const sort = sorted && sorted.find(col => col.id === column.id);

            return {
              className: classNames({
                [styles.theadTh]: true,
                [styles.fixedTh]: this.props.fixedColumn,
                [styles.centeredTh]: column.centered,
                [styles.pointer]: state.sortable && column.sortable !== false,
                [styles.desc]: sort && sort.desc,
                [styles.asc]: sort && !sort.desc,
              })
            };
          }}
          getTbodyProps={() => ({ className: styles.tbody })}
          getTrGroupProps={() => ({ className: styles.trGroup })}
          getTrProps={() => ({ className: styles.tr })}
          getThProps={() => ({ className: styles.th })}
          getTdProps={() => ({ className: this.props.fixedColumn ? styles.fixedTd : styles.td })}
          getLoadingProps={() => ({
            className: loading ? styles.loadingActive : styles.loading
          })}
          getNoDataProps={() => ({
            className: classNames({
              [styles.noData]: !empty,
              [styles.noDataActive]: empty,
              [styles.hideNoData]: hideNoData
            })
          })}

          {...this.props}

          data={data}
          total={total}
          columns={this.state.columns}
          showPageSizeOptions={false}
          PaginationComponent={Paginator}
        />
      </Fragment>
    );
  }
}
