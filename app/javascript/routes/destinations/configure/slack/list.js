import React, { Component } from 'react'
import Button from 'components/button'
import { ADD_CONFIGURATION } from 'modules/connection/reactions/base'
import styles from '../index.scss'
import listStyles from './list.scss'
import MaterialIcon from 'material-icons-react'
import Toggle from 'react-toggle'

class Configuration extends Component {
  renderRealtime(props) {
    const {
      isAll,
      segmentName,
      channels, // @TODO Hook to Slack to keep channel names up to date.
     } = props
     const channelNames = channels.map(c => '#' + c.name).join(', ')

     return <span>Send <b>realtime</b> notifications about { isAll && <b>all</b> } new { !isAll && <b>{ segmentName }</b> } users to <b>{ channelNames }</b>.</span>
  }
  renderScheduled(props) {
    const {
      isAll,
      segmentName,
      channels, // @TODO Hook to Slack to keep channel names up to date.
      type,
      frequency,
      time,
     } = props

     const channelNames = channels.map(c => '#' + c.name).join(', ')

     return <span>Send <b>{ frequency } { time }</b> summaries about { isAll && <b>all</b> } new { !isAll && <b>{ segmentName }</b> } users to <b>{ channelNames }</b>.</span>
  }
  render() {
    const summary = this.props.type === 'realtime' ? this.renderRealtime(this.props) : this.renderScheduled(this.props)

    return (
      <div className={ listStyles.configuration }>
        <div className={ listStyles.summary }>
          { summary }
        </div>
        <div className={ listStyles.actions }>
          <Toggle className={ listStyles.toggle } />
          <a className={ listStyles.edit }>
            <MaterialIcon icon="edit" size={16} />
          </a>
          <a className={ listStyles.delete }>
            <MaterialIcon icon="delete" size={16} />
          </a>
        </div>
      </div>
    )
  }
}

class SlackConfigurationList extends Component {
  render() {
    const { hub, scoreId } = this.props

    const fakeConfigs = [{
      isAll: true,
      segmentName: null,
      channels: [{
        id: 'CABC123',
        name: 'Sales'
      }],
      type: 'realtime'
    }]

    const configurations = fakeConfigs.map(c => <Configuration {...c} />)

    return [
      <div className={ styles.options }>
        { configurations }
      </div>,
      <div className={ styles.footer }>
        <Button onClick={() => hub.emit(ADD_CONFIGURATION, scoreId)}>Add Configuration</Button>
      </div>
    ]
  }
}

export default SlackConfigurationList
