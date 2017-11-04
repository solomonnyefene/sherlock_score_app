import React from 'react';
import { AutoSizer, Table, Column, ColumnSizer, Grid } from 'react-virtualized';
import classNames from 'classnames';
import 'react-virtualized/styles.css';

import style from './top_users.scss';
import Header from './header';

import Donut from 'components/donut.js';

const TABLE_HEADERS = [ 'Identity', 'Score' ];
const USERS = [
  [ { name: null, image: null }, { score: null } ],
  [ { name: null, image: null }, { score: null } ],
  [ { name: null, image: null }, { score: null } ],
  [ { name: null, image: null }, { score: null } ],
  [ { name: null, image: null }, { score: null } ]
];

const identityColumn = ({ name, image }) => {
  return (
    <div>
      {(image && name) ? <BlankIdentity /> : <BlankIdentity />}
    </div>
  );
}

const scoreColumn = ({ score }) => {
  return (
    <div>
      {score ? <BlankScore /> : <BlankScore />}
    </div>
  );
}

const BlankIdentity = () => {
  return (
    <div className={ style.blankIdentity }>
      <div className={ style.avatar }></div>
      <div className={ style.name }></div>
    </div>
  );
}

const BlankScore = () => {
  return (
    <div className={ style.blankScore }>
      <div className={ style.score }></div>
      <Donut className={style.donut} percent={null} radius={12} strokeWidth={6} showNum={false} />
    </div>
  );
}

const cellRenderer = ({columnIndex, key, rowIndex, style: defaultStyle }) => {
  const Cell = columnIndex === 0 ? identityColumn : scoreColumn;

  return (
    <div className={ style.tableCell } key={ key } style={ defaultStyle }>
      <Cell {...USERS[rowIndex][columnIndex]} />
    </div>
  );
}

const headerCellRenderer = ({columnIndex, key, rowIndex, style: defaultStyle }) => {
  const Cell = columnIndex === 0 ? identityColumn : scoreColumn;
  defaultStyle['height'] -= 2;

  return (
    <div className={ classNames(style.tableCell, style.headerCell) } key={ key } style={ defaultStyle }>
      {TABLE_HEADERS[columnIndex]}
    </div>
  );
}

const TopUsers = () => (
  <div className={classNames(style.topUsers, style.cell)}>
    <Header label="Top users" />
    
    <AutoSizer disableHeight>
      {( { width }) => (
        <div>
          <Grid
            cellRenderer={headerCellRenderer}
            className={style.HeaderGrid}
            width={width-2}
            height={40}
            rowHeight={40}
            columnWidth={({ index }) => {
              if (index === 0) {
                return (width-2)/3;
              } else if (index === 1) {
                return (width-2)/3*2;
              }

              return (width-2);
            }}
            rowCount={1}
            columnCount={2}
          />
          <Grid
            columnWidth={({ index }) => {
              if (index === 0) {
                return (width-2)/3;
              } else if (index === 1) {
                return (width-2)/3*2;
              }

              return (width-2);
            }}
            columnCount={USERS.length}
            height={300}
            overscanColumnCount={10}
            cellRenderer={cellRenderer}
            rowHeight={60}
            rowCount={USERS.length}
            width={(width-2)}
          />
        </div>
      )}
    </AutoSizer>
  </div>
)

export default TopUsers;
