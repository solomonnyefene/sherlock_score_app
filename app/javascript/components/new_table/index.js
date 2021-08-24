import PropTypes from 'prop-types';
import React, { Fragment } from 'react';
import ReactTable from 'react-table';
import ReactTooltip from 'react-tooltip';
import classNames from 'classnames';
import filter from 'lodash/filter';
import noop from 'lodash/noop';

import ColumnSelector from 'components/new_table/components/column_selector';
import Paginator from 'components/new_table/components/paginator';
import styles from './index.module.scss';

export default class Table extends React.Component {
  static propTypes = {
    columnSelectionHeader: PropTypes.string,
    columns: PropTypes.array,
    data: PropTypes.array,
    exportTable: PropTypes.func,
    fixedColumn: PropTypes.bool,
    header: PropTypes.func,
    onChangeColumnSelection: PropTypes.func,
    selectColumns: PropTypes.bool,
    sortable: PropTypes.bool,
    total: PropTypes.number,
    cleanHeader: PropTypes.bool,
    borderless: PropTypes.bool,
  };

  static defaultProps = {
    onChangeColumnSelection: noop,
    sortable: true,
    cleanHeader: false,
    borderless: false,
  };

  state = {
    columns: this.props.columns,
    columnsMapped: false,
    exportMenu: false,
  };

  componentDidMount() {
    this.setState(
      {
        columns: this.mapColumns(this.state.columns),
      },
      () => this.setState({ columnsMapped: true })
    );
  }

  componentDidUpdate(prevProps) {
    const { columns } = this.props;

    if (prevProps.columns !== columns) {
      this.setState({
        columns: this.mapColumns(columns),
      });
    }
  }

  mapColumns(columns) {
    this.setState({ columnsMapped: false });
    return columns.map((column) => ({
      ...column,
      Cell: column.render,
      accessor: column.accessor,
      Header: this.renderHeader(column),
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
    this.props.onChangeColumnSelection(cols, selectedCol);
  };

  renderHeader(column) {
    const { id, header, tooltip } = column;
    const defaultHeader = <span className={styles.th}>{column.name}</span>;
    const component = header || defaultHeader;

    return (
      <Fragment>
        {component}
        {tooltip && (
          <Fragment>
            <ReactTooltip id={`tooltip-${id}`} effect="solid">
              <div className={styles.tooltipContainer}>{tooltip}</div>
            </ReactTooltip>
            <div
              data-tip
              data-for={`tooltip-${id}`}
              className={styles.tooltipIcon}
            >
              <i className="fa fa-info-circle" />
            </div>
          </Fragment>
        )}
      </Fragment>
    );
  }

  renderColumnSelector = () => {
    const { columns } = this.state;

    const { selectColumns } = this.props;

    if (!selectColumns) {
      return null;
    }

    const isGroup = Boolean(columns[0].group);

    if (!isGroup) {
      return (
        <ColumnSelector
          options={columns}
          onChange={(option) => this.toggleColumns(option)}
        />
      );
    }

    const lists = [
      {
        header: 'Sherlock Traits',
        options: filter(columns, (column) => {
          return (
            column.group === 'sherlock' &&
            column.id !== 'name' &&
            column.id !== 'score' &&
            column.id !== 'score_change' &&
            column.id !== 'display_name'
          );
        }),
      },
      {
        header: 'Custom Traits',
        options: filter(columns, { group: 'custom' }),
      },
    ];

    return (
      <ColumnSelector
        lists={lists}
        onChange={(option) => this.toggleColumns(option)}
      />
    );
  };

  exportTable = (currentOnly) => {
    this.setState({ exportMenu: false });

    const { columns } = this.state;
    const filteredTable = currentOnly
      ? columns.filter((col) => col.show)
      : columns;
    this.props.exportTable(filteredTable, currentOnly);
  };

  render() {
    const {
      data,
      header,
      total,
      loading,
      noDataText,
      exportTable,
      title,
      cleanHeader,
      borderless,
    } = this.props;

    const empty = !loading && !data.length;
    const hideNoData = noDataText === null;

    return (
      <Fragment>
        <div className={styles.tableHeader}>
          {title && (
            <div className={styles.tableTitle}>
              <h5>{title}</h5>
              {exportTable && (
                <button
                  className={styles.exportBtn}
                  onClick={() =>
                    this.setState({ exportMenu: !this.state.exportMenu })
                  }
                >
                  Export
                </button>
              )}
              {exportTable && this.state.exportMenu && (
                <div className={styles.exportMenu}>
                  <div onClick={() => this.exportTable(true)}>
                    Export currently displayed custom traits
                  </div>
                  <div onClick={() => this.exportTable(false)}>
                    Export all custom traits
                  </div>
                </div>
              )}
            </div>
          )}
          {header && header()}
          {this.renderColumnSelector()}
        </div>
        <ReactTable
          defaultSortDesc
          resizable={false}
          multiSort={false}
          loadingText={<span className="fa fa-circle-notch fa-spin" />}
          noDataText="No results found."
          getProps={() => ({ className: styles.wrapper })}
          getTableProps={() => ({
            className: classNames(styles.table, {
              [styles.tableBorderless]: borderless,
            }),
          })}
          getTheadProps={() => ({ className: styles.thead })}
          getTheadTrProps={() => ({
            className: classNames({
              [styles.theadTr]: !cleanHeader,
              [styles.theadTrClean]: cleanHeader,
            }),
          })}
          getTheadThProps={(state, rowInfo, column) => {
            const { sorted } = state;
            const sort = sorted && sorted.find((col) => col.id === column.id);

            return {
              className: classNames({
                [styles.theadTh]: true,
                [styles.fixedTh]: this.props.fixedColumn,
                [styles.centeredTh]: column.centered,
                [styles.pointer]: state.sortable && column.sortable !== false,
                [styles.desc]: sort && sort.desc,
                [styles.asc]: sort && !sort.desc,
              }),
            };
          }}
          getTbodyProps={() => ({ className: styles.tbody })}
          getTrGroupProps={() => ({ className: styles.trGroup })}
          getTrProps={() => ({ className: styles.tr })}
          getThProps={() => ({ className: styles.th })}
          getTdProps={() => ({
            className: this.props.fixedColumn
              ? styles.fixedTd
              : this.props.allowOverflow
              ? [styles.td, styles.TDoverflow]
              : styles.td,
          })}
          getLoadingProps={() => ({
            className: loading ? styles.loadingActive : styles.loading,
          })}
          getNoDataProps={() => ({
            className: classNames({
              [styles.noData]: !empty,
              [styles.noDataActive]: empty,
              [styles.hideNoData]: hideNoData,
            }),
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
