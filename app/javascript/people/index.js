import React, { Component } from 'react'
import style from './index.scss'
import { AutoSizer, ColumnSizer, MultiGrid } from 'react-virtualized'
import 'react-virtualized/styles.css';

const tableHeaders = [
  'Identity',
  'Score',
  'Ran Report',
  'Saved Report',
  'Invited Teammate',
  'Created Campaign',
  'Sent Message',
  'Another One',
  'Another Two',
  'Another Three'
]
const fake = [
  {},
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 },
  { avatar: '', identity: 'gabe', score: 80, ranReport: 20, savedReport: 80, invitedTeammate: 5, createdCampaign: 1, sentMessage: 4 }
]


class People extends Component {
  constructor(props) {
    super(props)

    this.state = {
      fixedColumnCount: 2,
      fixedRowCount: 1,
      scrollToColumn: 0,
      scrollToRow: 0
    }

    this.renderCell = this.renderCell.bind(this)
  }
  renderCell({ columnIndex, key, rowIndex, style: defaultStyles }) {
    // If we're in row 0 dispaly the header.
    if (rowIndex === 0) {
      return (
        <div
          className={ style.tableHeader }
          key={key}
          style={defaultStyles}>
          { tableHeaders[columnIndex] }
        </div>
      )
    }

    return (
      <div className={ style.tableCell } key={key} style={defaultStyles}>
        { rowIndex }
      </div>
    );
  }
  render() {
    return [
      <div className={ style.header }>
        <h1 className={ style.title }>People</h1>
      </div>,
      <div className={ style.container }>
        <div className={ style.activeUsers }>
          <h1 className={ style.count }>1337 Active Users</h1>
          <AutoSizer disableHeight>
            {({ width }) => (
              <ColumnSizer
                columnMinWidth={100}
                columnCount={4}
                key="GridColumnSizer"
                width={width}>
                {({adjustedWidth, columnWidth, registerChild}) => (
                  <MultiGrid
                    { ...this.state }
                    cellRenderer={this.renderCell}
                    columnWidth={columnWidth}
                    columnCount={tableHeaders.length}
                    classNameTopLeftGrid={ style.fixedGrid }
                    classNameBottomLeftGrid={ style.fixedGrid  }
                    enableFixedColumnScroll
                    enableFixedRowScroll
                    height={300}
                    rowHeight={40}
                    rowCount={100}
                    width={adjustedWidth} />
                )}
              </ColumnSizer>
            )}
          </AutoSizer>
        </div>
      </div>
    ]
  }
}

export default People
