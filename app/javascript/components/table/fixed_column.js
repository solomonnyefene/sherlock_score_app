import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './fixed_column.scss';
import { Link } from 'react-router-dom';
import classNames from 'classnames';
import { AutoSizer, ColumnSizer, ScrollSync, Grid } from 'react-virtualized';
import Table from './index';
import 'react-virtualized/styles.css';
import { noop } from 'underscore';

import Heading from 'components/layout/heading';
import Hero from 'components/hero';
import Button from 'components/button';
import Donut from 'components/donut';
import MaterialIcon from 'material-icons-react';
import { CELLS } from './cells';

import Faker from 'faker';

// Table height in pixels
const TABLE_HEIGHT = 500;
const ROW_HEIGHT = 80;
const ROW_HEADER_HEIGHT = 38;

// Overscan values - how many rows
// or cols to render above/below/beside
// the visible grid.
const OVERSCAN_COL_COUNT = 0;
const OVERSCAN_ROW_COUNT = 5;

// The Header text of the people table.
// Table column === index
// const COLUMNS = [
//   { name: 'Identity', type: 'bold' },
//   { name: 'Score' },
//   { name: 'Ran Report' },
//   { name: 'Saved Report' },
//   { name: 'Invited Teammate' },
//   { name: 'Created Campaign' },
//   { name: 'Sent Message' },
//   { name: 'Another One' },
//   { name: 'Another Two' },
//   { name: 'Another Three' }
// ]

const COLUMNS = [
  {
    name: 'Event',
    type: 'bold',
    size: 2
  },
  {
    name: 'Weight'
  },
  {
    name: 'Total Events'
  },
  {
    name: '% of Total Score',
    type: 'percent'
  }
]

const SEGMENTS = [
  [ 'Ran report', 88, 45, 80 ],
  [ 'Saved report', 77, 22, 44 ],
  [ 'Invited teammate', 55, 22, 21 ],
  [ 'Exported report', 40, 22, 44 ],
  [ 'Created campaign', 18, 22, 44 ]
];

// Just some fake data taken from the KM score page.
// The `columns` array reflects the grid order: score, ran report, saved report...
const DATA_SCHMATA = [];
for(let i=0;i<50;i++){
  let gender = ['men', 'women'][Math.floor(Math.random() * 2)];
  let profileInt = Math.floor(Math.random() * 75);
  let avatarUrl = `https://randomuser.me/api/portraits/${gender}/${profileInt}.jpg`;

  DATA_SCHMATA.push({
    "__kmid": Math.floor(Math.random() * 1000000),
    "identity": Faker.internet.email(),
    "avatar": avatarUrl,
    "columns": [
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100),
      Math.floor(Math.random() * 100)
    ]
  });
}

export default class FixedColumn extends Component {
  static propTypes = {
    columns: PropTypes.array,
    data: PropTypes.array,
    onRowClick: PropTypes.func
  };

  static defaultProps = {
    columns: [],
    data: [],
    onRowClick: noop
  };

  constructor(props) {
    super(props)

    this.state = {
      data: DATA_SCHMATA, // Naturally sorted list.
      sortBy: 1, // Column index - default to score
      sortOrder: 'desc', // Default to desc
    }

    this.onSort = this.onSort.bind(this)
    this.renderRightGridHeaderCell = this.renderRightGridHeaderCell.bind(this)
    this.renderHeaderCell = this.renderHeaderCell.bind(this)
    this.renderRightGridBodyCell = this.renderRightGridBodyCell.bind(this)
    this.renderLeftGridBodyCell = this.renderLeftGridBodyCell.bind(this)
  }

  componentWillUpdate(nextProps, nextState) {
    const {
      sortBy: prevSortBy,
      sortOrder: prevSortOrder
    } = this.state

    // Only resort if needed.
    if (
      nextState.sortBy !== prevSortBy ||
      nextState.sortOrder !== prevSortOrder
    ) {
      let { data, sortBy, sortOrder } = nextState

      data = data.sort((a, b) => {
        // Sorting by identity if the column is 0
        if (sortBy === 0) {
          return a.identity > b.identity
        }

        // Else sorting by a column which is an assumed integer.
        const column = sortBy - 1 // We offset bc columns doesn't include identity.
        return a.columns[column] - b.columns[column]
      })

      if (sortOrder === 'desc') {
        data = data.reverse()
      }

      this.setState({
        data
      })
    }
  }

  onSort(columnIndex) {
    const {
      sortBy: prevSortBy,
      sortOrder: prevSortOrder
    } = this.state

    // Change the sort order if they're clicking
    // on the current sortBy column.
    if (prevSortBy === columnIndex) {
      this.setState(prevState => ({
        sortOrder: prevSortOrder === 'asc' ? 'desc' : 'asc'
      }))

      return
    }

    this.setState(prevState => ({
      sortBy: columnIndex,
      sortOrder: 'desc' // Default to desc
    }))
  }

  /**
   * A special method used the top-right grid
   * that return null for the first two columns since
   * those two columns are handled by the left grid.
   */
  renderRightGridHeaderCell({ columnIndex, key, rowIndex, style }) {
    // Skip out on rendering the first two cols.
    if (columnIndex < 2)
      return

    return this.renderHeaderCell({ columnIndex, key, rowIndex, style })
  }

  /**
   * Returns the general cell header elements, bro.
   */
  renderHeaderCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    // Figure out who has the icon and what direction it should be going.
    let icon
    if (columnIndex === this.state.sortBy) {
      const direction = this.state.sortOrder === 'asc' ? 'arrow_drop_up' : 'arrow_drop_down'
      icon = <MaterialIcon icon={direction}  />
    }
    defaultStyle['height'] -= 2;

    return (
      <div onClick={() => this.onSort(columnIndex)} className={ styles.tableHeader } key={key} style={ defaultStyle }>
        <div className={ styles.label }>{ COLUMNS[columnIndex].name }</div>
        { icon }
      </div>
    )
  }

  /**
   * Returns the element for any body cell in the right
   * body grid. @NOTE References dummy data, this will need
   * to be replaced with the actual query result from store.
   */
  renderRightGridBodyCell({columnIndex, key, rowIndex, style: defaultStyle }) {
    // Skips the first two columns since those are fixed
    // and handled by the Left Grid.
    if (columnIndex < 2)
      return

    return (
      <div className={ styles.tableCell } key={ key } style={ defaultStyle }>
        { this.state.data[rowIndex].columns[columnIndex - 1] || '0' }
      </div>
    )
  }

  /**
   * Returns the element for the fixed left grid. Depending on
   * the column index it returns a formatted identity cell
   * or a formatted score cell
   */
  renderLeftGridBodyCell({ columnIndex, key, rowIndex, style: defaultStyle }) {
    if (columnIndex === 0) {
      // Pull dummy data.
      // @TODO Get from query results in store.
      const id = this.state.data[rowIndex].identity;
      const avatarUrl = this.state.data[rowIndex].avatar;

      // Format that identity cell, bro.
      return (
        <Link to={`/person/${id}`} className={ classNames(styles.tableCell, styles.tableIdentityCell) } key={ key } style={ defaultStyle }>
          <div className={ styles.img } style={{backgroundImage:`url(${avatarUrl})`}}></div>
          <div className={ styles.email }>{ id }</div>
        </Link>
      )
    }

    // Pull from dummy data.
    // @TODO Pull from store
    const score = this.state.data[rowIndex].columns[0];

    // Format the score cell
    return (
      <div className={ styles.tableCell } key={ key } style={ defaultStyle }>
        <div className={ styles.score }>{ score }</div>
        <Donut className={styles.donut} percent={score} radius={12} strokeWidth={6} showNum={false} />
      </div>
    )
  }

  /**
   * Returns the fixed widths for the first two columns.
   */
  calculateColumnWidth({ index }) {
    // Returns a 300px width value if the column is the Identity column.
    if ( index === 0 ) {
      return 300
    }

    // Returns a 200px width value for other columns aka the Score column.
    return 200
  }

  render() {
    const columnCount = COLUMNS.length;
    const rowCount = DATA_SCHMATA.length;

    // .people is a duplicate of the table on the People tab. Should be a component.
    return (
      <div className={styles.container}>
        <div className={styles.fixed}>
          <Table columns={COLUMNS} data={SEGMENTS} />
        </div>
        <div className={styles.table}>
          <div className={styles.fluid}>
            <Table columns={COLUMNS} data={SEGMENTS} />
          </div>
        </div>
      </div>
    )
  }
}
