import React, { Component } from 'react'
import Button from 'components/button'
import mountReactions, { ADD_CONFIGURATION } from 'modules/connection/reactions/base'
import styles from '../index.scss'
import listStyles from './list.scss'
import MaterialIcon from 'material-icons-react'
import Toggle from 'react-toggle'

const QUANTILE_NAMES = [
  'Highly Engaged',
  'Engaged',
  'Passive',
  'Unengaged',
  'In Danger'
].reverse()

class Configuration extends Component {
  renderRealtime(props) {
    const {
      segment_type,
      segment,
      config, // @TODO Hook to Slack to keep channel names up to date.
     } = props
     const channelNames = config.map(c => '#' + c.name).join(', ')
     const isAll = segment_type === 'all_quantiles'
     const segmentName = QUANTILE_NAMES[segment - 1]

     return <span>Send <b>realtime</b> notifications about { isAll && <b>all</b> } new { !isAll && <b>{ segmentName }</b> } users to <b>{ channelNames }</b>.</span>
  }
  render() {
    return (
      <div className={ listStyles.configuration }>
        <div className={ listStyles.summary }>
          { this.renderRealtime(this.props) }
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
  componentWillMount() {
    mountReactions()
  }
  render() {
    const { hub, scoreId, store } = this.props
    const {
      connection: {
        data: { monitoredSegments: { byScoreId } }
      }
    } = store

    const monitoredSegments = byScoreId[scoreId] || []

    const fakeConfigs = [{
      isAll: true,
      segmentName: null,
      channels: [{
        id: 'CABC123',
        name: 'Sales'
      }],
      type: 'realtime'
    }]

    const configurations = monitoredSegments.map(ms => <Configuration {...ms} />)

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
