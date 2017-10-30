import React, { Component } from 'react'
import style from './index.scss'
import { AutoSizer, MultiGrid } from 'react-virtualized'

const tableHeaders = [
  'Identity',
  'Score',
  'Ran Report',
  'Saved Report',
  'Invited Teammate',
  'Created Campaign',
  'Sent Message'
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
  renderCell({ columnIndex, key, rowIndex, style }) {
    // If we're in row
    if (rowIndex === 0) {
      return (
        <div
          key={key}
          style={style}>
          { tableHeaders[columnIndex] }
        </div>
      )
    }

    return (
      <div key={key} style={style}>
        {columnIndex}, {rowIndex}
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
                  <MultiGrid
                    { ...this.state }
                    cellRenderer={this.renderCell}
                    columnWidth={75}
                    columnCount={tableHeaders.length}
                    enableFixedColumnScroll
                    enableFixedRowScroll
                    height={300}
                    rowHeight={40}
                    rowCount={100}
                    width={width} />
            )}
          </AutoSizer>
        </div>
      </div>
    ]
  }
}

export default People
