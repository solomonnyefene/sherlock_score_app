import React, { Component } from 'react'
import Button from 'components/button'
import mountReactions, { ADD_CONFIGURATION } from 'modules/connection/reactions/base'
import styles from '../index.scss'
import listStyles from './list.scss'
import MaterialIcon from 'material-icons-react'
import Select from 'components/km_select'

class Channel extends Component {
  renderRealtime(props) {
    const {
      id,
      name
     } = props

     return <span><b>#{ name }</b></span>
  }
  render() {
    return (
      <div className={ listStyles.configuration }>
        <div className={ listStyles.summary }>
          { this.renderRealtime(this.props) }
        </div>
        <div className={ listStyles.actions }>
          <a onClick={this.props.onDelete} className={ listStyles.delete }>
            <MaterialIcon icon="delete" size={16} />
          </a>
        </div>
      </div>
    )
  }
}

class SlackConfigurationList extends Component {
  state = {
    slackChannels: [],
    selectedChannel: null
  }

  componentWillMount() {
    const { connection } = this.props
    fetch(`/products/${ connection.product_id }/slack_channels/`, {
      credentials: 'same-origin'
    })
      .then(r => r.json())
      .then(({ data: { slackChannels } }) => {
        this.setState({ slackChannels })
      })
  }

  onChannelChange = ({ key, name }) => this.setState({ selectedChannel: { id: key, name } })
  onAddChannel = () => {
    const { selectedChannel } = this.state
    const { config, configId, connection, scoreId, refetch } = this.props

    // Sanity checks.
    if (!selectedChannel) {
      return
    }

    if (config && config.channels && config.channels.find(c => c.id === selectedChannel.id)) {
      alert('Channel already added.')
      return
    }

    // Create or update the config.
    let request
    if (!config) {
      request = fetch(`/products/${connection.product_id}/scores/${ scoreId }/connection_configs`, {
        credentials: 'same-origin',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: connection.provider,
          config: { channels: [selectedChannel] }
        })
      })
    } else {
      request = fetch(`/products/${connection.product_id}/scores/${ scoreId }/connection_configs/${ configId }`, {
        credentials: 'same-origin',
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          provider: connection.provider,
          config: { ...config, channels: [...(!!config.channels && config.channels), selectedChannel] }
        })
      })
    }

    request
      .then(r => r.json())
      .then(refetch)
      .catch(e => {
        console.error(e)
        alert(e.message)
      })
  }

  onDeleteChannel = (id) => {
    const { config, configId, connection, scoreId, refetch } = this.props

    // Sanity checks.
    if (!id) {
      return
    }

    if (config && !config.channels.find(c => c.id === id)) {
      alert("Channel isn't saved.")
      return
    }

    // Delete the channel object.
    const index = config.channels.findIndex(c => c.id === id)
    config.channels.splice(index, 1)

    fetch(`/products/${connection.product_id}/scores/${ scoreId }/connection_configs/${ configId }`, {
      credentials: 'same-origin',
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        provider: connection.provider,
        config
      })
    }).then(r => r.json())
      .then(refetch)
      .catch(e => {
        console.error(e)
        alert(e.message)
      })
  }

  render() {
    const { slackChannels, selectedChannel } = this.state
    const { view, scoreId, config = {} } = this.props
    const { channels = [] } = config

    const channelList = channels.map((channel) => <Channel onDelete={() => this.onDeleteChannel(channel.id)} {...channel} />)
    const options = slackChannels.map(c => ({ key: c.id, name: c.name }))

    return [
      <div className={ styles.options }>
        { channelList.length ? channelList : <span>Select and add a channel to start receiving daily updates.</span> }
      </div>,
      <div className={ styles.footer }>
        <Select options={options} onChange={this.onChannelChange} />
        <Button disabled={!selectedChannel} onClick={this.onAddChannel}>Add Channel</Button>
      </div>
    ]
  }
}

export default SlackConfigurationList
