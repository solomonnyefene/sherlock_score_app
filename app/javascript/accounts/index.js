import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { pieData } from 'components/donut';
import { PieChart, Pie } from 'recharts';
import MaterialIcon from 'material-icons-react';
import styles from './index.scss';
import { Grid, AutoSizer } from 'react-virtualized';
import 'react-virtualized/styles.css';

import Heading from 'components/layout/heading';
import Faker from 'faker';

import Donut from 'components/donut.js';

const GRID_HEADERS = [
  'Company',
  'Avg Score',
  'Active Users',
  'Total Users',
  '% of users Active'
];

const ACCOUNTS = [];
for(let i=0;i<50;i++){
  let score = Faker.random.number(100);
  let totalUsers = Faker.random.number(1000);
  let activeUsers = Faker.random.number(totalUsers);
  let percentActive = parseInt((activeUsers / totalUsers) * 100) + '%';

  ACCOUNTS.push({
    "__kmid": Faker.random.number(),
    "columns": [
      Faker.company.companyName(),
      score,
      activeUsers,
      totalUsers,
      percentActive
    ]
  });
}

const ROW_HEIGHT = 80;
const ROW_HEADER_HEIGHT = 38;
const TABLE_HEIGHT = ACCOUNTS.length * ROW_HEIGHT;

class Accounts extends Component {
  constructor(props) {
    super(props)

    this.onSort = this.onSort.bind(this)
    this.renderHeader = this.renderHeader.bind(this)
    this.renderCell = this.renderCell.bind(this)

    this.state = {
      data: ACCOUNTS,
      sortBy: 1, // Default to avg score
      sortOrder: 'desc' // Default to desc
    }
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
        // Column 0 is the name aka a string.
        if (sortBy === 0)
          return a[sortBy] > b[sortBy]

        return a[sortBy] - b[sortBy]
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
  renderCell({ columnIndex, rowIndex, key, style: defaultStyle }) {
      let sidekick;
      let label = ( <span>{ ACCOUNTS[rowIndex].columns[columnIndex] }</span> );

      if (columnIndex === 0) {
        let company = ACCOUNTS[rowIndex].columns[columnIndex];
        label = (
          <Link to={`/account/${company}`}>{company}</Link>
        );
      }

      if (columnIndex === 1) {
        const percent = ACCOUNTS[rowIndex].columns[1];
        sidekick = (
          <Donut className={styles.donut} percent={percent} radius={12} strokeWidth={6} showNum={false} />
        );
      }

      return (
        <div className={ styles.tableCell } key={key} style={defaultStyle}>
          { label }
          { sidekick }
        </div>
      )
  }
  renderHeader({ columnIndex, rowIndex, key, style: defaultStyle }) {
    // Figure out who has the icon and what direction it should be going.
    let icon
    if (columnIndex === this.state.sortBy) {
      const direction = this.state.sortOrder === 'asc' ? 'arrow_drop_up' : 'arrow_drop_down'
      icon = <MaterialIcon icon={direction} />
    }
    defaultStyle['height'] -= 2;

    return (
      <div
        onClick={ () => this.onSort(columnIndex) }
        className={ styles.tableHeader } key={key} style={defaultStyle}
      >
        <div className={ styles.label }>{ GRID_HEADERS[columnIndex] }</div>
        { icon }
      </div>
    )
  }
  render() {
    return (
      <div>
        <Heading>Accounts</Heading>
        <div className={ styles.content }>
          <div className={ styles.segments }>
            <h1 className={ styles.count }>1337 Accounts</h1>

            <AutoSizer disableHeight>
              {({ width }) => (
                <div>
                  <Grid
                    cellRenderer={this.renderHeader}
                    columnCount={5}
                    columnWidth={({ index }) => {
                      if (index === 0) {
                        return (width * .4) - 2;
                      }

                      return (width * .15);
                    }}
                    height={ROW_HEADER_HEIGHT}
                    rowCount={1}
                    rowHeight={ROW_HEADER_HEIGHT}
                    width={width}
                  />
                  <Grid
                    cellRenderer={this.renderCell}
                    columnCount={5}
                    columnWidth={({ index }) => {
                      if (index === 0) {
                        return (width * .4) - 2;
                      }

                      return (width * .15);
                    }}
                    height={TABLE_HEIGHT}
                    rowCount={ACCOUNTS.length}
                    rowHeight={ROW_HEIGHT}
                    width={width}
                  />
                </div>
              )}
            </AutoSizer>
          </div>
        </div>
      </div>
    )
  }
}

export default Accounts;
