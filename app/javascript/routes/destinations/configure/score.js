import React, { Component } from 'react'
import MaterialIcon from 'material-icons-react'
import Button from 'components/button'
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
  componentWillMount() {
    this.props.hub.emit(MOUNT_SCORE, this.props.scoreId)
  }

  render () {
    const {
      scoreId,
      connection = {}, // Cheap
      store,
      hub,
      ProviderComponents
    } = this.props
    const { connection: { ui: { configure } } } = store
    const ui = configure[scoreId] || {}
    const view = ui.view

    const scoreName = 'Trial Users'

    return (
      <div className={ styles.score }>
        <div className={ styles.header }>
          <span className={ styles.arrow }>
            <MaterialIcon icon="keyboard_arrow_down" size={18} />
          </span>
          <h2>{ scoreName }</h2>
        </div>

        { !ProviderComponents && 'Loading' }
        { ProviderComponents
          && view === 'list'
          && <ProviderComponents.List store={store} hub={hub} scoreId={scoreId} connectionId={connection.id} /> }
        { ProviderComponents
          && view === 'configure'
          && <ProviderComponents.Configure store={store} hub={hub} scoreId={scoreId} connectionId={connection.id} /> }

      </div>
    )
  }
}

export default Score
