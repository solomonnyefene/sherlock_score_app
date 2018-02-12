import React, { Component } from 'react'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'
import Toggle from 'react-toggle'
import styles from './index.scss'

import { MOUNT_SCORE } from 'modules/connection/reactions/base'

/**
 * The <Score /> component has two states. A read state that lists
 * the current configurations. For some connections this state can be
 * very similar to each other, like segment, and for other connections
 * these states can be completely different. Each Score component
 * gets its own Controller. These controller extend Configuration
 * controller which extends the Base controller. The ConfigurationController
 * takes care of basic saving and loading of configurations. The Score-related
 * Controllers take care of UI state.
 */
class Score extends Component {
  state = {
    view: 'list'
  }

  onConfigure = () => this.setState({ view: 'configure' })

  onToggle = (e) => {
    const { connection, configId, scoreId, refetch, config } = this.props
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
          active: e.target.checked,
          config: {}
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
          active: e.target.checked,
          config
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

  render () {
    const { view } = this.state
    const {
      active,
      connection,
      ProviderComponents
    } = this.props

    const scoreName = 'Default Score'

    return (
      <div className={ styles.score }>
        <div className={ styles.header }>
          <span className={ styles.arrow }>
            <MaterialIcon icon="keyboard_arrow_down" size={18} />
          </span>
          <h2>{ scoreName }</h2>
          <Toggle className={ styles.toggle } checked={active} onChange={this.onToggle} />
        </div>

        { !ProviderComponents && connection.provider === 'slack' && 'Loading' }
        { ProviderComponents
          && connection.provider === 'slack'
          && view === 'list'
          && <ProviderComponents.List view={view} onConfigure={this.onConfigure} {...this.props} /> }

      </div>
    )
  }
}

export default Score
